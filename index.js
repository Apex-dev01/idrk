/**
 * GeForce NOW Proxy Server
 * 
 * Main Express application integrating all proxy components:
 * - HTTP/HTML/JS/CSS rewriting middleware
 * - Service worker injection
 * - WebSocket bidirectional relay
 * - Session and authentication handling
 * - Static asset serving
 */

import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import fetch from 'node-fetch';
import config from './config/index.js';
import { getAuthMiddleware, authErrorHandler } from './src/auth-middleware.js';
import { initWebSocketRelay, closeAllConnections } from './src/ws-relay.js';
import { rewriteContent, extractOriginalUrl } from './src/rewriter.js';

/**
 * Logger utility
 */
const logger = {
  info: (msg) => config.logging.level !== 'off' && console.log(`[SERVER] ${msg}`),
  warn: (msg) => config.logging.level !== 'off' && console.warn(`[SERVER] ${msg}`),
  error: (msg) => console.error(`[SERVER] ${msg}`),
};

/**
 * Initialize Express app
 */
const app = express();

// Trust proxy headers (important for proper IP/protocol detection)
if (config.server.trustProxy) {
  app.set('trust proxy', true);
}

/**
 * Global middleware
 */

// CORS middleware
if (config.cors.enabled) {
  app.use(cors({
    origin: config.cors.origins,
    credentials: config.cors.credentials,
  }));
}

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Auth & session middleware
getAuthMiddleware().forEach(middleware => app.use(middleware));

/**
 * Static file serving
 */
app.use(express.static('public'));

/**
 * API Routes
 */

// Health check endpoint
app.get('/api/health', (req, res) => {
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
app.get('/api/session', (req, res) => {
  if (!req.session) {
    return res.status(404).json({ error: 'No session' });
  }
  
  res.json({
    id: req.session.id,
    createdAt: req.session.createdAt,
    lastActivity: req.session.lastActivity,
    csrfToken: res.locals.csrfToken,
  });
});

// Clear session
app.post('/api/session/clear', (req, res) => {
  req.session.destroy((err) => {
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
app.all('/proxy/:protocol/:host/*', async (req, res) => {
  try {
    const { protocol, host } = req.params;
    const pathname = '/' + req.params[0];
    const targetUrl = `${protocol}://${host}${pathname}${req.url.split('?')[1] ? '?' + req.url.split('?')[1] : ''}`;
    
    logger.info(`Proxying request: ${req.method} ${targetUrl}`);
    
    // Prepare request options
    const options = {
      method: req.method,
      headers: {
        ...req.headers,
        host: host,
        // Remove proxy-specific headers
        'x-forwarded-for': undefined,
        'x-forwarded-proto': undefined,
        'x-forwarded-host': undefined,
      },
    };
    
    // Add body for non-GET requests
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      options.body = JSON.stringify(req.body);
    }
    
    // Fetch from target
    const response = await fetch(targetUrl, options);
    
    // Get response body
    const contentType = response.headers.get('content-type') || '';
    let body;
    
    if (contentType.includes('text') || contentType.includes('javascript') || contentType.includes('json') || contentType.includes('html') || contentType.includes('css')) {
      body = await response.text();
      
      // Apply rewriting if enabled
      if (config.rewriting.enabled) {
        body = rewriteContent(body, targetUrl, contentType);
      }
    } else {
      body = await response.buffer();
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
    
  } catch (error) {
    logger.error(`Proxy error: ${error.message}`);
    res.status(502).json({
      error: 'Proxy request failed',
      message: error.message,
      target: req.params,
    });
  }
});

// Fallback proxy route (alternative format)
app.all('/proxy/*', async (req, res) => {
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
    
  } catch (error) {
    logger.error(`Fallback proxy error: ${error.message}`);
    res.status(502).json({ error: 'Proxy request failed', message: error.message });
  }
});

/**
 * Error handling middleware
 */
app.use(authErrorHandler);

app.use((err, req, res, next) => {
  logger.error(`Unhandled error: ${err.message}`);
  logger.error(err.stack);
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred',
  });
});

/**
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
  });
});

/**
 * Create HTTP server
 */
const server = createServer(app);

/**
 * Initialize WebSocket relay
 */
const wss = initWebSocketRelay(server);

/**
 * Start server
 */
const PORT = config.server.port;
const HOST = config.server.host;

server.listen(PORT, HOST, () => {
  logger.info('='.repeat(60));
  logger.info('GeForce NOW Proxy Server Started');
  logger.info('='.repeat(60));
  logger.info(`Server: http://${HOST}:${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Rewriting: ${config.rewriting.enabled ? 'enabled' : 'disabled'}`);
  logger.info(`Service Worker: ${config.serviceWorker.enabled ? 'enabled' : 'disabled'}`);
  logger.info(`WebSocket Relay: ${config.websocket.enabled ? 'enabled' : 'disabled'}`);
  logger.info(`Session Persistence: ${config.session.persistent ? 'enabled' : 'disabled'}`);
  logger.info('='.repeat(60));
});

/**
 * Graceful shutdown
 */
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

function gracefulShutdown() {
  logger.info('Shutting down gracefully...');
  
  // Close WebSocket connections
  if (wss) {
    closeAllConnections();
  }
  
  // Close HTTP server
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
  
  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error('Forcing shutdown...');
    process.exit(1);
  }, 10000);
}

export default app;
