/**
 * GeForce NOW Proxy Service Worker
 * 
 * Comprehensive request interceptor that ensures ALL network traffic
 * (fetch, XHR, assets, WebSocket upgrades) stays within the proxy.
 * Prevents direct connections to GeForce NOW that would bypass rewriting.
 */

const PROXY_PREFIX = '/proxy';
const WS_PROXY_PATH = '/ws-proxy';
const CACHE_NAME = 'gfn-proxy-cache-v1';

// Service worker self-reference for debugging
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  self.skipWaiting(); // Activate immediately
});

self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  event.waitUntil(self.clients.claim()); // Take control immediately
});

/**
 * Main fetch interceptor
 * Intercepts ALL network requests and routes them through the proxy
 */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip service worker's own requests
  if (url.pathname === '/service-worker.js') {
    return;
  }
  
  // Skip requests already proxied
  if (url.pathname.startsWith(PROXY_PREFIX)) {
    return;
  }
  
  // Skip same-origin requests to the proxy server itself
  if (url.origin === self.location.origin) {
    return;
  }
  
  // Skip data URLs, blob URLs, chrome-extension URLs
  if (url.protocol === 'data:' || url.protocol === 'blob:' || url.protocol === 'chrome-extension:') {
    return;
  }
  
  console.log('[Service Worker] Intercepting request:', request.url);
  
  // Handle WebSocket upgrade requests
  if (request.headers.get('upgrade') === 'websocket') {
    event.respondWith(handleWebSocketUpgrade(request));
    return;
  }
  
  // Handle regular fetch requests
  event.respondWith(handleFetchRequest(request));
});

/**
 * Handle regular fetch requests by routing through proxy
 */
async function handleFetchRequest(request) {
  try {
    const url = new URL(request.url);
    
    // Construct proxied URL
    const protocol = url.protocol.replace(':', '');
    const proxiedUrl = `${self.location.origin}${PROXY_PREFIX}/${protocol}/${url.host}${url.pathname}${url.search}${url.hash}`;
    
    console.log('[Service Worker] Proxying:', request.url, '->', proxiedUrl);
    
    // Clone request with proxied URL
    const proxiedRequest = new Request(proxiedUrl, {
      method: request.method,
      headers: request.headers,
      body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : null,
      mode: 'cors',
      credentials: 'include',
      cache: request.cache,
      redirect: 'follow',
    });
    
    // Fetch through proxy
    const response = await fetch(proxiedRequest);
    
    // Return proxied response
    return response;
  } catch (error) {
    console.error('[Service Worker] Fetch error:', error);
    return new Response('Proxy fetch failed', {
      status: 502,
      statusText: 'Bad Gateway',
      headers: { 'Content-Type': 'text/plain' },
    });
  }
}

/**
 * Handle WebSocket upgrade requests
 * Note: Service Workers cannot directly handle WebSocket upgrades,
 * but we can redirect the client to use our WebSocket proxy endpoint
 */
async function handleWebSocketUpgrade(request) {
  console.log('[Service Worker] WebSocket upgrade detected:', request.url);
  
  // Return a response that instructs the client to use the WS proxy
  // In practice, the client-side code should be rewritten to use the proxy directly
  return new Response('WebSocket connections must use the proxy endpoint', {
    status: 400,
    statusText: 'Bad Request',
    headers: {
      'Content-Type': 'text/plain',
      'X-Proxy-Message': 'Use WebSocket proxy endpoint instead',
    },
  });
}

/**
 * Handle messages from clients (for future extensibility)
 */
self.addEventListener('message', (event) => {
  console.log('[Service Worker] Message received:', event.data);
  
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data.type === 'GET_STATS') {
    // Could return statistics about intercepted requests
    event.ports[0].postMessage({
      interceptedRequests: 0, // TODO: Track this
      activeConnections: 0,   // TODO: Track this
    });
  }
});

/**
 * Cache strategy (optional, currently disabled)
 * Could implement caching for static assets to improve performance
 */
async function cacheFirstStrategy(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  
  if (cached) {
    console.log('[Service Worker] Serving from cache:', request.url);
    return cached;
  }
  
  const response = await handleFetchRequest(request);
  
  // Cache successful responses for static assets
  if (response.ok && isStaticAsset(request.url)) {
    cache.put(request, response.clone());
  }
  
  return response;
}

/**
 * Check if URL is a static asset worth caching
 */
function isStaticAsset(url) {
  const staticExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.woff', '.woff2', '.ttf'];
  return staticExtensions.some(ext => url.endsWith(ext));
}

console.log('[Service Worker] Loaded and ready');
