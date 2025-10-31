import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import cors from "cors";
import fetch from "node-fetch";
import { storage } from "./storage";
// @ts-ignore - JS modules without types
import config from "../config/index.js";
// @ts-ignore - JS modules without types
import { getAuthMiddleware, authErrorHandler } from "../src/auth-middleware.js";
// @ts-ignore - JS modules without types
import { initWebSocketRelay, closeAllConnections } from "../src/ws-relay.js";
// @ts-ignore - JS modules without types
import { rewriteContent, extractOriginalUrl } from "../src/rewriter.js";

// Extend Express Request type to include session
declare module 'express-serve-static-core' {
  interface Request {
    session: any;
  }
}

/**
 * Logger utility
 */
const logger = {
  info: (msg: string) => config.logging.level !== 'off' && console.log(`[PROXY] ${msg}`),
  warn: (msg: string) => config.logging.level !== 'off' && console.warn(`[PROXY] ${msg}`),
  error: (msg: string) => console.error(`[PROXY] ${msg}`),
};

export async function registerRoutes(app: Express): Promise<Server> {
  /**
   * CORS middleware for proxy
   */
  if (config.cors.enabled) {
    app.use('/proxy', cors({
      origin: config.cors.origins,
      credentials: config.cors.credentials,
    }));
    app.use('/api/proxy', cors({
      origin: config.cors.origins,
      credentials: config.cors.credentials,
    }));
  }

  /**
   * Apply auth middleware
   */
  getAuthMiddleware().forEach((middleware: any) => app.use(middleware));

  /**
   * Serve service worker
   */
  app.get('/service-worker.js', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/javascript');
    res.setHeader('Service-Worker-Allowed', '/');
    res.sendFile('service-worker.js', { root: 'public' });
  });

  /**
   * API Routes
   */

  // Health check endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      uptime: process.uptime(),
      config: {
        rewriting: config.rewriting.enabled,
        serviceWorker: config.serviceWorker.enabled,
        websocket: config.websocket.enabled,
      },
    });
  });

  // Get session info
  app.get('/api/session', (req: Request, res: Response) => {
    if (!req.session) {
      return res.status(404).json({ error: 'No session' });
    }
    
    res.json({
      id: (req.session as any).id,
      createdAt: (req.session as any).createdAt,
      lastActivity: (req.session as any).lastActivity,
      csrfToken: res.locals.csrfToken,
    });
  });

  // Clear session
  app.post('/api/session/clear', (req: Request, res: Response) => {
    req.session.destroy((err: any) => {
      if (err) {
        logger.error(`Failed to destroy session: ${err.message}`);
        return res.status(500).json({ error: 'Failed to clear session' });
      }
      res.clearCookie(config.session.name);
      res.json({ success: true });
    });
  });

  /**
   * Main proxy route handler
   * Format: /proxy/{protocol}/{host}{pathname}
   */
  app.all('/proxy/:protocol/:host/*', async (req: Request, res: Response) => {
    try {
      const { protocol, host } = req.params;
      const pathname = '/' + req.params[0];
      const targetUrl = `${protocol}://${host}${pathname}${req.url.split('?')[1] ? '?' + req.url.split('?')[1] : ''}`;
      
      logger.info(`Proxying request: ${req.method} ${targetUrl}`);
      
      // Sanitize headers - clone and remove hop-by-hop headers
      const headers: any = { ...req.headers };
      delete headers['x-forwarded-for'];
      delete headers['x-forwarded-proto'];
      delete headers['x-forwarded-host'];
      delete headers['connection'];
      delete headers['host'];
      delete headers['content-length']; // Will be recomputed by fetch
      headers.host = host;
      
      // Prepare request options
      const options: any = {
        method: req.method,
        headers,
      };
      
      // Add body for non-GET requests - use raw body to preserve binary/form data
      if (req.method !== 'GET' && req.method !== 'HEAD' && (req as any).rawBody) {
        options.body = (req as any).rawBody;
      }
      
      // Fetch from target
      const response = await fetch(targetUrl, options);
      
      // Get response body
      const contentType = response.headers.get('content-type') || '';
      let body: string | Buffer;
      
      if (contentType.includes('text') || contentType.includes('javascript') || contentType.includes('json') || contentType.includes('html') || contentType.includes('css')) {
        body = await response.text();
        
        // Apply rewriting if enabled
        if (config.rewriting.enabled) {
          body = rewriteContent(body, targetUrl, contentType);
        }
      } else {
        body = Buffer.from(await response.arrayBuffer());
      }
      
      // Forward response headers
      response.headers.forEach((value, key) => {
        // Skip some headers that shouldn't be forwarded
        if (!['content-encoding', 'transfer-encoding', 'content-length', 'connection'].includes(key.toLowerCase())) {
          res.setHeader(key, value);
        }
      });
      
      // Send response
      res.status(response.status).send(body);
      
    } catch (error: any) {
      logger.error(`Proxy error: ${error.message}`);
      res.status(502).json({
        error: 'Proxy request failed',
        message: error.message,
        target: req.params,
      });
    }
  });

  // Fallback proxy route (alternative format)
  app.all('/proxy/*', async (req: Request, res: Response) => {
    try {
      const proxyPath = req.params[0];
      const targetUrl = extractOriginalUrl(`/proxy/${proxyPath}`);
      
      if (!targetUrl) {
        return res.status(400).json({ error: 'Invalid proxy URL format' });
      }
      
      logger.info(`Proxying (fallback): ${req.method} ${targetUrl}`);
      
      // Redirect to proper proxy format
      const url = new URL(targetUrl);
      const protocol = url.protocol.replace(':', '');
      const redirectUrl = `/proxy/${protocol}/${url.host}${url.pathname}${url.search}`;
      
      res.redirect(redirectUrl);
      
    } catch (error: any) {
      logger.error(`Fallback proxy error: ${error.message}`);
      res.status(502).json({ error: 'Proxy request failed', message: error.message });
    }
  });

  /**
   * Error handling middleware
   */
  app.use(authErrorHandler);

  /**
   * Create HTTP server
   */
  const httpServer = createServer(app);

  /**
   * Initialize WebSocket relay
   */
  const wss = initWebSocketRelay(httpServer);

  /**
   * Log proxy server initialization
   */
  logger.info('='.repeat(60));
  logger.info('GeForce NOW Proxy Server Initialized');
  logger.info('='.repeat(60));
  logger.info(`Rewriting: ${config.rewriting.enabled ? 'enabled' : 'disabled'}`);
  logger.info(`Service Worker: ${config.serviceWorker.enabled ? 'enabled' : 'disabled'}`);
  logger.info(`WebSocket Relay: ${config.websocket.enabled ? 'enabled' : 'disabled'}`);
  logger.info(`Session Persistence: ${config.session.persistent ? 'enabled' : 'disabled'}`);
  logger.info('='.repeat(60));

  /**
   * Graceful shutdown handler
   */
  const gracefulShutdown = () => {
    logger.info('Shutting down gracefully...');
    
    // Close WebSocket connections
    if (wss) {
      closeAllConnections();
    }
    
    // Close HTTP server
    httpServer.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
    
    // Force shutdown after 10 seconds
    setTimeout(() => {
      logger.error('Forcing shutdown...');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', gracefulShutdown);
  process.on('SIGINT', gracefulShutdown);

  return httpServer;
}
