/**
 * Authentication & Session Middleware
 * 
 * Handles cookie rewriting, session persistence, CSRF protection,
 * and token management for seamless GeForce NOW login and gameplay.
 */

import session from 'express-session';
import cookieParser from 'cookie-parser';
import config from '../config/index.js';

/**
 * Logger utility
 */
const logger = {
  info: (msg) => config.logging.level !== 'off' && config.logging.categories.session && console.log(`[AUTH] ${msg}`),
  warn: (msg) => config.logging.level !== 'off' && console.warn(`[AUTH] ${msg}`),
  error: (msg) => console.error(`[AUTH] ${msg}`),
};

/**
 * Initialize cookie parser middleware
 */
export function initCookieParser() {
  return cookieParser(config.session.secret);
}

/**
 * Initialize session middleware
 */
export function initSession() {
  const sessionConfig = {
    secret: config.session.secret,
    name: config.session.name,
    resave: false,
    saveUninitialized: false,
    cookie: config.session.cookie,
    rolling: config.session.rolling,
  };
  
  logger.info('Session middleware initialized');
  return session(sessionConfig);
}

/**
 * Cookie rewriting middleware
 * Rewrites cookies from target domain to proxy domain
 */
export function cookieRewriter(req, res, next) {
  if (!config.cookies.rewriteDomains) {
    return next();
  }
  
  // Intercept Set-Cookie headers in response
  const originalSetHeader = res.setHeader;
  res.setHeader = function(name, value) {
    if (name.toLowerCase() === 'set-cookie') {
      const cookies = Array.isArray(value) ? value : [value];
      const rewritten = cookies.map(cookie => rewriteCookie(cookie, req));
      logger.info(`Rewriting ${cookies.length} cookie(s)`);
      return originalSetHeader.call(this, name, rewritten);
    }
    return originalSetHeader.call(this, name, value);
  };
  
  next();
}

/**
 * Rewrite a single cookie string
 */
function rewriteCookie(cookieString, req) {
  let rewritten = cookieString;
  
  // Rewrite domain attribute
  const domainMatch = cookieString.match(/Domain=([^;]+)/i);
  if (domainMatch) {
    const originalDomain = domainMatch[1];
    const proxyDomain = config.cookies.proxyDomain;
    rewritten = rewritten.replace(
      /Domain=[^;]+/i,
      `Domain=${proxyDomain}`
    );
    logger.info(`Cookie domain rewritten: ${originalDomain} -> ${proxyDomain}`);
  } else {
    // Add proxy domain if not present
    rewritten += `; Domain=${config.cookies.proxyDomain}`;
  }
  
  // Ensure SameSite is compatible with proxy
  if (!rewritten.match(/SameSite=/i)) {
    rewritten += `; SameSite=Lax`;
  }
  
  // Handle Secure flag based on environment
  if (config.session.cookie.secure && !rewritten.match(/Secure/i)) {
    rewritten += `; Secure`;
  }
  
  return rewritten;
}

/**
 * Session token refresh middleware
 * Automatically refreshes session tokens before expiry
 */
export function tokenRefresher(req, res, next) {
  if (!config.session.tokenRefresh.enabled) {
    return next();
  }
  
  if (!req.session) {
    return next();
  }
  
  // Check if session needs refresh
  const now = Date.now();
  const sessionAge = now - (req.session.createdAt || now);
  const maxAge = config.session.cookie.maxAge;
  const threshold = config.session.tokenRefresh.threshold;
  
  if (sessionAge > maxAge - threshold) {
    logger.info(`Session approaching expiry, refreshing... (age: ${Math.floor(sessionAge / 1000)}s)`);
    
    // Touch the session to extend it
    req.session.touch();
    req.session.save((err) => {
      if (err) {
        logger.error(`Failed to refresh session: ${err.message}`);
      } else {
        logger.info('Session refreshed successfully');
      }
    });
  }
  
  next();
}

/**
 * CSRF protection middleware (basic implementation)
 */
export function csrfProtection(req, res, next) {
  if (!config.security.csrf) {
    return next();
  }
  
  // Skip CSRF for GET, HEAD, OPTIONS requests
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  
  // Check CSRF token
  const token = req.headers['x-csrf-token'] || req.body?._csrf;
  const sessionToken = req.session?.csrfToken;
  
  if (!sessionToken) {
    // Generate new token if missing
    req.session.csrfToken = generateToken();
    logger.info('CSRF token generated for new session');
    return next();
  }
  
  if (token !== sessionToken) {
    logger.warn('CSRF token mismatch');
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }
  
  next();
}

/**
 * Inject CSRF token into session
 */
export function injectCsrfToken(req, res, next) {
  if (!config.security.csrf || !req.session) {
    return next();
  }
  
  if (!req.session.csrfToken) {
    req.session.csrfToken = generateToken();
  }
  
  // Make token available in response
  res.locals.csrfToken = req.session.csrfToken;
  
  next();
}

/**
 * Generate random token
 */
function generateToken() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

/**
 * Session initialization middleware
 * Ensures session is properly initialized with metadata
 */
export function initializeSession(req, res, next) {
  if (!req.session) {
    return next();
  }
  
  // Initialize session metadata
  if (!req.session.id) {
    req.session.id = generateToken();
    req.session.createdAt = Date.now();
    logger.info(`New session created: ${req.session.id}`);
  }
  
  // Track last activity
  req.session.lastActivity = Date.now();
  
  next();
}

/**
 * Request logger middleware
 */
export function requestLogger(req, res, next) {
  if (config.logging.level === 'verbose') {
    logger.info(`${req.method} ${req.path} - Session: ${req.session?.id || 'none'}`);
  }
  next();
}

/**
 * Error handler for session/auth errors
 */
export function authErrorHandler(err, req, res, next) {
  if (err.code === 'EBADCSRFTOKEN') {
    logger.error('Invalid CSRF token');
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }
  
  if (err.message?.includes('session')) {
    logger.error(`Session error: ${err.message}`);
    return res.status(500).json({ error: 'Session error' });
  }
  
  next(err);
}

/**
 * Get all auth middleware in correct order
 */
export function getAuthMiddleware() {
  return [
    initCookieParser(),
    initSession(),
    cookieRewriter,
    tokenRefresher,
    injectCsrfToken,
    initializeSession,
    requestLogger,
  ];
}

export default {
  initCookieParser,
  initSession,
  cookieRewriter,
  tokenRefresher,
  csrfProtection,
  injectCsrfToken,
  initializeSession,
  requestLogger,
  authErrorHandler,
  getAuthMiddleware,
};
