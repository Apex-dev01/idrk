/**
 * WebSocket Relay Module
 * 
 * Bidirectional WebSocket proxy with complete request/response relaying.
 * Includes WebRTC relay scaffolding for future cloud streaming protocol support.
 */

import { WebSocketServer, WebSocket } from 'ws';
import { URL } from 'url';
import config from '../config/index.js';

/**
 * Logger utility
 */
const logger = {
  info: (msg) => config.logging.level !== 'off' && config.logging.categories.websocket && console.log(`[WS-RELAY] ${msg}`),
  warn: (msg) => config.logging.level !== 'off' && console.warn(`[WS-RELAY] ${msg}`),
  error: (msg) => console.error(`[WS-RELAY] ${msg}`),
};

/**
 * Active WebSocket connections map
 */
const connections = new Map();

/**
 * Initialize WebSocket relay server
 */
export function initWebSocketRelay(server) {
  if (!config.websocket.enabled) {
    logger.info('WebSocket relay is disabled');
    return null;
  }

  const wss = new WebSocketServer({ 
    server,
    path: config.websocket.path,
  });

  wss.on('connection', handleClientConnection);
  
  logger.info(`WebSocket relay initialized on path: ${config.websocket.path}`);
  
  return wss;
}

/**
 * Handle new client WebSocket connection
 */
function handleClientConnection(clientWs, req) {
  const connId = generateConnectionId();
  logger.info(`New client connection: ${connId}`);
  
  // Extract target URL from query parameters
  const url = new URL(req.url, `http://${req.headers.host}`);
  const targetUrl = url.searchParams.get('target');
  
  if (!targetUrl) {
    logger.error(`No target URL provided for connection: ${connId}`);
    clientWs.close(1008, 'Target URL required');
    return;
  }
  
  logger.info(`Connecting to target: ${targetUrl}`);
  
  // Create connection to target WebSocket server
  let targetWs;
  try {
    targetWs = new WebSocket(targetUrl, {
      headers: {
        // Forward relevant headers
        'User-Agent': req.headers['user-agent'],
        'Origin': req.headers['origin'] || 'https://play.geforcenow.com',
      },
    });
  } catch (error) {
    logger.error(`Failed to connect to target: ${error.message}`);
    clientWs.close(1011, 'Target connection failed');
    return;
  }
  
  // Store connection pair
  const connection = {
    id: connId,
    client: clientWs,
    target: targetWs,
    targetUrl,
    created: Date.now(),
  };
  connections.set(connId, connection);
  
  // Set up bidirectional message relay
  setupMessageRelay(connection);
  
  // Set up connection lifecycle handlers
  setupConnectionHandlers(connection);
  
  // Set up ping/pong for keep-alive
  setupKeepAlive(connection);
}

/**
 * Set up bidirectional message relay between client and target
 */
function setupMessageRelay(connection) {
  const { id, client, target } = connection;
  
  // Client -> Target relay
  client.on('message', (data, isBinary) => {
    if (target.readyState === WebSocket.OPEN) {
      logger.info(`[${id}] Relaying message from client to target (${data.length} bytes)`);
      target.send(data, { binary: isBinary });
    }
  });
  
  // Target -> Client relay
  target.on('message', (data, isBinary) => {
    if (client.readyState === WebSocket.OPEN) {
      logger.info(`[${id}] Relaying message from target to client (${data.length} bytes)`);
      client.send(data, { binary: isBinary });
    }
  });
}

/**
 * Set up connection lifecycle handlers
 */
function setupConnectionHandlers(connection) {
  const { id, client, target } = connection;
  
  // Target connection opened
  target.on('open', () => {
    logger.info(`[${id}] Target connection established`);
  });
  
  // Target connection error
  target.on('error', (error) => {
    logger.error(`[${id}] Target connection error: ${error.message}`);
    client.close(1011, 'Target connection error');
  });
  
  // Target connection closed
  target.on('close', (code, reason) => {
    logger.info(`[${id}] Target connection closed: ${code} - ${reason}`);
    client.close(code, reason);
    connections.delete(id);
  });
  
  // Client connection error
  client.on('error', (error) => {
    logger.error(`[${id}] Client connection error: ${error.message}`);
    target.close(1011, 'Client connection error');
  });
  
  // Client connection closed
  client.on('close', (code, reason) => {
    logger.info(`[${id}] Client connection closed: ${code} - ${reason}`);
    target.close(code, reason);
    connections.delete(id);
  });
}

/**
 * Set up ping/pong keep-alive mechanism
 */
function setupKeepAlive(connection) {
  const { id, client, target } = connection;
  
  if (!config.websocket.pingInterval) return;
  
  const pingInterval = setInterval(() => {
    if (client.readyState === WebSocket.OPEN) {
      client.ping();
    }
    if (target.readyState === WebSocket.OPEN) {
      target.ping();
    }
  }, config.websocket.pingInterval);
  
  // Clear interval on close
  const cleanup = () => clearInterval(pingInterval);
  client.on('close', cleanup);
  target.on('close', cleanup);
}

/**
 * Generate unique connection ID
 */
function generateConnectionId() {
  return `ws-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get active connection statistics
 */
export function getConnectionStats() {
  return {
    activeConnections: connections.size,
    connections: Array.from(connections.values()).map(conn => ({
      id: conn.id,
      targetUrl: conn.targetUrl,
      uptime: Date.now() - conn.created,
      clientState: conn.client.readyState,
      targetState: conn.target.readyState,
    })),
  };
}

/**
 * Close all active connections
 */
export function closeAllConnections() {
  logger.info(`Closing ${connections.size} active connections`);
  connections.forEach(conn => {
    conn.client.close(1001, 'Server shutting down');
    conn.target.close(1001, 'Server shutting down');
  });
  connections.clear();
}

// ============================================================================
// WebRTC Relay Scaffolding (TODO: Implement for advanced cloud streaming)
// ============================================================================

/**
 * TODO: Initialize WebRTC relay for peer-to-peer data channel support
 * 
 * This is a placeholder for future WebRTC implementation. WebRTC relay
 * requires handling:
 * - ICE candidate exchange
 * - SDP offer/answer negotiation
 * - Data channel creation and management
 * - STUN/TURN server configuration
 * - Media stream relay (audio/video for cloud gaming)
 * 
 * GeForce NOW uses WebRTC for low-latency game streaming. Full implementation
 * would require:
 * 1. Intercept RTCPeerConnection creation
 * 2. Proxy ICE candidates through the server
 * 3. Relay SDP offers/answers
 * 4. Establish data channel relay for game input
 * 5. Potentially relay media streams (complex)
 * 
 * References:
 * - https://webrtc.org/
 * - https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API
 */
export function initWebRTCRelay(server) {
  if (!config.webrtc.enabled) {
    logger.info('WebRTC relay is disabled (not yet implemented)');
    return null;
  }
  
  // TODO: Implement WebRTC signaling server
  // TODO: Implement ICE candidate relay
  // TODO: Implement SDP relay
  // TODO: Implement data channel proxy
  
  logger.warn('WebRTC relay is not yet implemented - this is a placeholder');
  
  return {
    // Placeholder methods for future implementation
    handleSignaling: (ws, message) => {
      logger.warn('WebRTC signaling not implemented');
    },
    relayIceCandidate: (peerId, candidate) => {
      logger.warn('ICE candidate relay not implemented');
    },
    relaySDP: (peerId, sdp) => {
      logger.warn('SDP relay not implemented');
    },
  };
}

export default {
  initWebSocketRelay,
  initWebRTCRelay,
  getConnectionStats,
  closeAllConnections,
};
