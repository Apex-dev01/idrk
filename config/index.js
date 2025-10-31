/**
 * GeForce NOW Proxy Configuration
 * 
 * Centralized configuration for proxy behavior, URL rewriting rules,
 * session management, and debugging options.
 */

export const config = {
  // Server Configuration
  server: {
    port: process.env.PORT || 5000,
    host: '0.0.0.0',
    trustProxy: true,
  },

  // Target Configuration
  target: {
    defaultUrl: 'https://play.geforcenow.com',
    allowedDomains: [
      'play.geforcenow.com',
      'geforcenow.com',
      '*.nvidia.com',
      '*.nvidiagrid.net',
    ],
  },

  // URL Rewriting Configuration
  rewriting: {
    enabled: true,
    
    // HTML attributes to rewrite
    htmlAttributes: [
      'src',
      'href',
      'action',
      'data-src',
      'data-href',
      'poster',
      'background',
    ],

    // CSS URL patterns to rewrite
    cssUrlPatterns: [
      /url\(['"]?([^'")]+)['"]?\)/gi,
      /@import\s+['"]([^'"]+)['"]/gi,
    ],

    // JavaScript patterns to rewrite
    jsPatterns: {
      // Rewrite fetch/XMLHttpRequest calls
      fetch: true,
      xhr: true,
      // Rewrite WebSocket connections
      websocket: true,
      // Rewrite dynamic imports
      dynamicImports: true,
    },

    // Domains to exclude from rewriting
    excludeDomains: [
      'localhost',
      '127.0.0.1',
    ],

    // Preserve query parameters
    preserveQueryParams: true,

    // Preserve URL fragments
    preserveFragments: true,
  },

  // Service Worker Configuration
  serviceWorker: {
    enabled: true,
    path: '/service-worker.js',
    scope: '/',
    
    // Intercept these request types
    interceptTypes: [
      'script',
      'style',
      'image',
      'font',
      'fetch',
      'xhr',
      'websocket',
    ],
  },

  // WebSocket Relay Configuration
  websocket: {
    enabled: true,
    path: '/ws-proxy',
    
    // WebSocket timeout (ms)
    timeout: 30000,
    
    // Maximum message size (bytes)
    maxMessageSize: 10 * 1024 * 1024, // 10MB
    
    // Keep-alive ping interval (ms)
    pingInterval: 30000,
  },

  // WebRTC Configuration (Scaffold for future implementation)
  webrtc: {
    enabled: false, // TODO: Implement WebRTC relay
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
    ],
    // Placeholder for future data channel relay
    dataChannelRelay: false,
  },

  // Session Management Configuration
  session: {
    secret: process.env.SESSION_SECRET || 'geforce-now-proxy-secret-change-in-production',
    name: 'gfn.proxy.sid',
    
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    },

    // Session persistence
    persistent: true,
    
    // Auto-renew session
    rolling: true,
    
    // Token refresh settings
    tokenRefresh: {
      enabled: true,
      threshold: 5 * 60 * 1000, // Refresh 5 minutes before expiry
    },
  },

  // Cookie Handling Configuration
  cookies: {
    // Rewrite cookie domains
    rewriteDomains: true,
    
    // Proxy domain for rewritten cookies
    proxyDomain: process.env.PROXY_DOMAIN || 'localhost',
    
    // Preserve these cookie names
    preserveCookies: [
      'gfn_session',
      'gfn_token',
      'auth_token',
    ],
  },

  // CORS Configuration
  cors: {
    enabled: true,
    credentials: true,
    origins: ['*'], // Restrict in production
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info', // off, error, warn, info, verbose
    
    // Log categories
    categories: {
      connection: true,
      rewrite: true,
      session: true,
      websocket: true,
      error: true,
    },

    // Console colors
    colors: true,
    
    // Timestamp format
    timestamp: true,
  },

  // Security Configuration
  security: {
    // Enable CSRF protection
    csrf: true,
    
    // Rate limiting
    rateLimit: {
      enabled: false, // TODO: Implement rate limiting
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // Max requests per window
    },
    
    // Allowed HTTP methods
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  },

  // Cache Configuration
  cache: {
    enabled: false, // TODO: Implement caching layer
    ttl: 60 * 60, // 1 hour
    
    // Cache these content types
    contentTypes: [
      'text/css',
      'text/javascript',
      'application/javascript',
      'image/*',
      'font/*',
    ],
  },
};

export default config;
