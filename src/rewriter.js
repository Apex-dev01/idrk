/**
 * URL Rewriter Module
 * 
 * Modular, context-aware rewriting engine for HTML, CSS, JavaScript,
 * and inline scripts. Ensures all resources are proxied through the
 * proxy server without leaking to direct origins.
 */

import * as cheerio from 'cheerio';
import { URL } from 'url';
import config from '../config/index.js';

/**
 * Logger utility
 */
const logger = {
  info: (msg) => config.logging.level !== 'off' && config.logging.categories.rewrite && console.log(`[REWRITE] ${msg}`),
  warn: (msg) => config.logging.level !== 'off' && console.warn(`[REWRITE] ${msg}`),
  error: (msg) => console.error(`[REWRITE] ${msg}`),
};

/**
 * Check if a URL should be rewritten
 */
export function shouldRewrite(url, baseUrl) {
  if (!url || typeof url !== 'string') return false;
  
  // Skip data URLs, blob URLs, and javascript: URLs
  if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('javascript:')) {
    return false;
  }
  
  // Skip anchor links
  if (url.startsWith('#')) {
    return false;
  }
  
  // Skip excluded domains
  try {
    const parsedUrl = new URL(url, baseUrl);
    return !config.rewriting.excludeDomains.some(domain => 
      parsedUrl.hostname === domain || parsedUrl.hostname.endsWith(`.${domain}`)
    );
  } catch {
    return true; // Rewrite relative URLs
  }
}

/**
 * Rewrite a single URL to proxy format
 */
export function rewriteUrl(url, baseUrl, proxyPrefix = '/proxy') {
  if (!shouldRewrite(url, baseUrl)) {
    return url;
  }

  try {
    // Handle relative URLs
    const absoluteUrl = new URL(url, baseUrl);
    
    // Convert to proxy format: /proxy/{protocol}/{hostname}{pathname}{search}{hash}
    const protocol = absoluteUrl.protocol.replace(':', '');
    const rewritten = `${proxyPrefix}/${protocol}/${absoluteUrl.host}${absoluteUrl.pathname}${absoluteUrl.search}${absoluteUrl.hash}`;
    
    logger.info(`Rewriting: ${url} -> ${rewritten}`);
    return rewritten;
  } catch (error) {
    logger.warn(`Failed to rewrite URL: ${url} - ${error.message}`);
    return url;
  }
}

/**
 * Extract original URL from proxy format
 */
export function extractOriginalUrl(proxyUrl) {
  // Format: /proxy/{protocol}/{hostname}{pathname}
  const match = proxyUrl.match(/^\/proxy\/([^/]+)\/([^/]+)(\/.*)?$/);
  if (!match) return null;
  
  const [, protocol, host, pathname = '/'] = match;
  return `${protocol}://${host}${pathname}`;
}

/**
 * Rewrite HTML content
 */
export function rewriteHtml(html, baseUrl, proxyPrefix = '/proxy') {
  if (!config.rewriting.enabled) return html;
  
  const $ = cheerio.load(html);
  
  // Rewrite all configured HTML attributes
  config.rewriting.htmlAttributes.forEach(attr => {
    $(`[${attr}]`).each((i, elem) => {
      const $elem = $(elem);
      const originalUrl = $elem.attr(attr);
      if (originalUrl) {
        const rewritten = rewriteUrl(originalUrl, baseUrl, proxyPrefix);
        $elem.attr(attr, rewritten);
      }
    });
  });
  
  // Rewrite inline styles
  $('[style]').each((i, elem) => {
    const $elem = $(elem);
    const style = $elem.attr('style');
    if (style) {
      const rewritten = rewriteCss(style, baseUrl, proxyPrefix);
      $elem.attr('style', rewritten);
    }
  });
  
  // Rewrite <style> tags
  $('style').each((i, elem) => {
    const $elem = $(elem);
    const css = $elem.html();
    if (css) {
      const rewritten = rewriteCss(css, baseUrl, proxyPrefix);
      $elem.html(rewritten);
    }
  });
  
  // Rewrite inline scripts (basic pattern matching)
  $('script:not([src])').each((i, elem) => {
    const $elem = $(elem);
    const script = $elem.html();
    if (script && config.rewriting.jsPatterns.fetch) {
      const rewritten = rewriteInlineJs(script, baseUrl, proxyPrefix);
      $elem.html(rewritten);
    }
  });
  
  // Inject service worker registration if enabled
  if (config.serviceWorker.enabled) {
    const swScript = `
      <script>
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.register('${config.serviceWorker.path}', { scope: '${config.serviceWorker.scope}' })
            .then(reg => console.log('[Proxy] Service worker registered:', reg.scope))
            .catch(err => console.error('[Proxy] Service worker registration failed:', err));
        }
      </script>
    `;
    $('head').append(swScript);
  }
  
  return $.html();
}

/**
 * Rewrite CSS content
 */
export function rewriteCss(css, baseUrl, proxyPrefix = '/proxy') {
  if (!config.rewriting.enabled) return css;
  
  let rewritten = css;
  
  // Rewrite url() declarations
  config.rewriting.cssUrlPatterns.forEach(pattern => {
    rewritten = rewritten.replace(pattern, (match, url) => {
      const cleanUrl = url.trim().replace(/['"]/g, '');
      const rewrittenUrl = rewriteUrl(cleanUrl, baseUrl, proxyPrefix);
      return match.replace(url, rewrittenUrl);
    });
  });
  
  return rewritten;
}

/**
 * Rewrite inline JavaScript (basic implementation)
 */
export function rewriteInlineJs(js, baseUrl, proxyPrefix = '/proxy') {
  if (!config.rewriting.enabled) return js;
  
  let rewritten = js;
  
  // Rewrite fetch calls (basic pattern matching)
  if (config.rewriting.jsPatterns.fetch) {
    rewritten = rewritten.replace(
      /fetch\s*\(\s*['"`]([^'"`]+)['"`]/g,
      (match, url) => {
        const rewrittenUrl = rewriteUrl(url, baseUrl, proxyPrefix);
        return match.replace(url, rewrittenUrl);
      }
    );
  }
  
  // Rewrite XMLHttpRequest.open calls
  if (config.rewriting.jsPatterns.xhr) {
    rewritten = rewritten.replace(
      /\.open\s*\(\s*['"`]([^'"`]+)['"`]\s*,\s*['"`]([^'"`]+)['"`]/g,
      (match, method, url) => {
        const rewrittenUrl = rewriteUrl(url, baseUrl, proxyPrefix);
        return match.replace(url, rewrittenUrl);
      }
    );
  }
  
  // Rewrite WebSocket connections
  if (config.rewriting.jsPatterns.websocket) {
    rewritten = rewritten.replace(
      /new\s+WebSocket\s*\(\s*['"`]([^'"`]+)['"`]/g,
      (match, url) => {
        // Convert ws:// to our WebSocket proxy endpoint
        const wsProxyUrl = `${config.websocket.path}?target=${encodeURIComponent(url)}`;
        return match.replace(url, wsProxyUrl);
      }
    );
  }
  
  return rewritten;
}

/**
 * Rewrite JavaScript file content
 */
export function rewriteJs(js, baseUrl, proxyPrefix = '/proxy') {
  // For now, use the same logic as inline JS
  // TODO: Implement more sophisticated JS rewriting with AST parsing
  return rewriteInlineJs(js, baseUrl, proxyPrefix);
}

/**
 * Determine content type and apply appropriate rewriting
 */
export function rewriteContent(content, contentType, baseUrl, proxyPrefix = '/proxy') {
  if (!config.rewriting.enabled) return content;
  
  const type = contentType ? contentType.toLowerCase() : '';
  
  if (type.includes('text/html') || type.includes('application/xhtml')) {
    return rewriteHtml(content, baseUrl, proxyPrefix);
  }
  
  if (type.includes('text/css')) {
    return rewriteCss(content, baseUrl, proxyPrefix);
  }
  
  if (type.includes('javascript') || type.includes('ecmascript')) {
    return rewriteJs(content, baseUrl, proxyPrefix);
  }
  
  return content;
}

export default {
  shouldRewrite,
  rewriteUrl,
  extractOriginalUrl,
  rewriteHtml,
  rewriteCss,
  rewriteJs,
  rewriteInlineJs,
  rewriteContent,
};
