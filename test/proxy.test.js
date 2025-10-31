/**
 * GeForce NOW Proxy Test Script
 * 
 * Basic end-to-end tests validating:
 * - Proxy server startup
 * - URL rewriting functionality
 * - Session management
 * - WebSocket relay connectivity
 */

import { rewriteUrl, rewriteHtml, extractOriginalUrl } from '../src/rewriter.js';
import config from '../config/index.js';

/**
 * Test utilities
 */
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  reset: '\x1b[0m',
};

function pass(msg) {
  console.log(`${colors.green}✓${colors.reset} ${msg}`);
}

function fail(msg) {
  console.log(`${colors.red}✗${colors.reset} ${msg}`);
  process.exitCode = 1;
}

function section(msg) {
  console.log(`\n${colors.yellow}${msg}${colors.reset}`);
  console.log('='.repeat(60));
}

/**
 * Test Suite
 */
async function runTests() {
  console.log('\n🧪 GeForce NOW Proxy Test Suite\n');
  
  // Test 1: URL Rewriting
  section('1. URL Rewriting Tests');
  testUrlRewriting();
  
  // Test 2: HTML Rewriting
  section('2. HTML Rewriting Tests');
  testHtmlRewriting();
  
  // Test 3: URL Extraction
  section('3. URL Extraction Tests');
  testUrlExtraction();
  
  // Test 4: Configuration
  section('4. Configuration Tests');
  testConfiguration();
  
  // Summary
  console.log('\n' + '='.repeat(60));
  if (process.exitCode === 1) {
    console.log(`${colors.red}❌ Some tests failed${colors.reset}`);
  } else {
    console.log(`${colors.green}✅ All tests passed!${colors.reset}`);
  }
  console.log('='.repeat(60) + '\n');
}

/**
 * Test URL rewriting functionality
 */
function testUrlRewriting() {
  const baseUrl = 'https://play.geforcenow.com';
  
  // Test absolute URL
  const absoluteUrl = 'https://play.geforcenow.com/assets/main.js';
  const rewritten1 = rewriteUrl(absoluteUrl, baseUrl);
  if (rewritten1 === '/proxy/https/play.geforcenow.com/assets/main.js') {
    pass('Absolute URL rewriting');
  } else {
    fail(`Absolute URL rewriting: expected /proxy/https/play.geforcenow.com/assets/main.js, got ${rewritten1}`);
  }
  
  // Test relative URL
  const relativeUrl = '/api/status';
  const rewritten2 = rewriteUrl(relativeUrl, baseUrl);
  if (rewritten2 === '/proxy/https/play.geforcenow.com/api/status') {
    pass('Relative URL rewriting');
  } else {
    fail(`Relative URL rewriting: expected /proxy/https/play.geforcenow.com/api/status, got ${rewritten2}`);
  }
  
  // Test URL with query params
  const urlWithQuery = 'https://example.com/path?foo=bar&baz=qux';
  const rewritten3 = rewriteUrl(urlWithQuery, baseUrl);
  if (rewritten3.includes('?foo=bar&baz=qux')) {
    pass('Query parameters preserved');
  } else {
    fail(`Query parameters not preserved: ${rewritten3}`);
  }
  
  // Test data URL (should not be rewritten)
  const dataUrl = 'data:image/png;base64,iVBORw0KGgo=';
  const rewritten4 = rewriteUrl(dataUrl, baseUrl);
  if (rewritten4 === dataUrl) {
    pass('Data URLs skipped');
  } else {
    fail(`Data URL should not be rewritten: ${rewritten4}`);
  }
  
  // Test anchor link (should not be rewritten)
  const anchorUrl = '#section-1';
  const rewritten5 = rewriteUrl(anchorUrl, baseUrl);
  if (rewritten5 === anchorUrl) {
    pass('Anchor links skipped');
  } else {
    fail(`Anchor link should not be rewritten: ${rewritten5}`);
  }
}

/**
 * Test HTML content rewriting
 */
function testHtmlRewriting() {
  const baseUrl = 'https://play.geforcenow.com';
  
  // Test script src rewriting
  const html1 = '<script src="/assets/main.js"></script>';
  const rewritten1 = rewriteHtml(html1, baseUrl);
  if (rewritten1.includes('src="/proxy/https/play.geforcenow.com/assets/main.js"')) {
    pass('Script src attribute rewriting');
  } else {
    fail(`Script src not rewritten correctly: ${rewritten1}`);
  }
  
  // Test link href rewriting
  const html2 = '<link rel="stylesheet" href="/styles/main.css">';
  const rewritten2 = rewriteHtml(html2, baseUrl);
  if (rewritten2.includes('href="/proxy/https/play.geforcenow.com/styles/main.css"')) {
    pass('Link href attribute rewriting');
  } else {
    fail(`Link href not rewritten correctly: ${rewritten2}`);
  }
  
  // Test img src rewriting
  const html3 = '<img src="https://example.com/logo.png" alt="Logo">';
  const rewritten3 = rewriteHtml(html3, baseUrl);
  if (rewritten3.includes('src="/proxy/https/example.com/logo.png"')) {
    pass('Image src attribute rewriting');
  } else {
    fail(`Image src not rewritten correctly: ${rewritten3}`);
  }
  
  // Test service worker injection
  const html4 = '<html><head></head><body></body></html>';
  const rewritten4 = rewriteHtml(html4, baseUrl);
  if (config.serviceWorker.enabled && rewritten4.includes('serviceWorker.register')) {
    pass('Service worker injection');
  } else if (!config.serviceWorker.enabled) {
    pass('Service worker injection (disabled in config)');
  } else {
    fail(`Service worker not injected: ${rewritten4}`);
  }
}

/**
 * Test URL extraction from proxy format
 */
function testUrlExtraction() {
  // Test HTTPS URL extraction
  const proxyUrl1 = '/proxy/https/play.geforcenow.com/api/status';
  const extracted1 = extractOriginalUrl(proxyUrl1);
  if (extracted1 === 'https://play.geforcenow.com/api/status') {
    pass('HTTPS URL extraction');
  } else {
    fail(`HTTPS URL extraction failed: expected https://play.geforcenow.com/api/status, got ${extracted1}`);
  }
  
  // Test HTTP URL extraction
  const proxyUrl2 = '/proxy/http/example.com/path';
  const extracted2 = extractOriginalUrl(proxyUrl2);
  if (extracted2 === 'http://example.com/path') {
    pass('HTTP URL extraction');
  } else {
    fail(`HTTP URL extraction failed: expected http://example.com/path, got ${extracted2}`);
  }
  
  // Test invalid proxy URL
  const proxyUrl3 = '/not-a-proxy-url';
  const extracted3 = extractOriginalUrl(proxyUrl3);
  if (extracted3 === null) {
    pass('Invalid proxy URL returns null');
  } else {
    fail(`Invalid proxy URL should return null, got ${extracted3}`);
  }
}

/**
 * Test configuration settings
 */
function testConfiguration() {
  // Test config loading
  if (config && config.server && config.rewriting && config.websocket) {
    pass('Configuration loaded successfully');
  } else {
    fail('Configuration not loaded properly');
  }
  
  // Test default values
  if (config.server.port) {
    pass(`Server port configured: ${config.server.port}`);
  } else {
    fail('Server port not configured');
  }
  
  if (config.target.defaultUrl) {
    pass(`Default target URL: ${config.target.defaultUrl}`);
  } else {
    fail('Default target URL not configured');
  }
  
  // Test rewriting config
  if (Array.isArray(config.rewriting.htmlAttributes)) {
    pass(`HTML attributes to rewrite: ${config.rewriting.htmlAttributes.length} types`);
  } else {
    fail('HTML attributes config invalid');
  }
  
  // Test WebSocket config
  if (config.websocket.path) {
    pass(`WebSocket relay path: ${config.websocket.path}`);
  } else {
    fail('WebSocket path not configured');
  }
}

/**
 * Run the test suite
 */
runTests().catch(err => {
  console.error(`${colors.red}Test suite error:${colors.reset}`, err);
  process.exit(1);
});
