# GeForce NOW Proxy

A comprehensive Node.js/Express proxy server for GeForce NOW cloud gaming platform with advanced HTTP/HTML/JS/CSS rewriting, service worker injection, WebSocket relay, and robust session management.

## Features

- **🔄 Complete URL Rewriting**: Modular, context-aware rewriting engine for HTML, CSS, JavaScript, and inline scripts
- **🛡️ Service Worker Injection**: Automatic injection and comprehensive request interception to prevent direct origin leaks
- **🔌 WebSocket Relay**: Bidirectional WebSocket proxying with full message relay support
- **🔐 Session Management**: Persistent login state with cookie domain rewriting, CSRF protection, and automatic token refresh
- **⚙️ Configurable**: Centralized configuration system for easy customization without editing source files
- **🚀 WebRTC Scaffold**: Placeholder implementation ready for WebRTC data channel relay (future development)
- **📝 Developer Console**: Comprehensive logging for debugging URL rewrites, sessions, and connections

## Project Structure

```
geforcenow-proxy/
├── config/
│   └── index.js          # Centralized configuration
├── public/
│   └── service-worker.js # Service worker for request interception
├── src/
│   ├── rewriter.js       # URL/content rewriting engine
│   ├── ws-relay.js       # WebSocket relay with WebRTC scaffold
│   └── auth-middleware.js # Session/cookie/auth handling
├── index.js              # Main Express proxy server
├── package.json
├── .env.example
└── README.md
```

## Installation

### Local Development

```bash
# Clone or download the project
cd geforcenow-proxy

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env with your settings (optional)
nano .env

# Start the proxy server
npm start
```

The proxy will start on `http://localhost:5000`

### Replit Usage

1. Fork or import this repository to Replit
2. Click the "Run" button - Replit will automatically:
   - Install dependencies
   - Start the proxy server
   - Open the web view

No additional cloud configuration required!

## Usage

### Basic Usage

1. **Start the proxy server**:
   ```bash
   npm start
   ```

2. **Open the web interface**:
   - Navigate to `http://localhost:5000` (or your Replit URL)
   - The launcher UI will load automatically

3. **Launch GeForce NOW**:
   - The default target URL is `https://play.geforcenow.com`
   - Click "Launch" to start the proxied session
   - All resources will be rewritten and routed through the proxy

4. **Use the developer console**:
   - Click the terminal icon in the header to view logs
   - Monitor URL rewrites, WebSocket connections, and session activity
   - Use for debugging proxy or login issues

### Configuration

All configuration is centralized in `config/index.js`:

#### Key Configuration Options

```javascript
// Enable/disable URL rewriting
config.rewriting.enabled = true;

// Service worker injection
config.serviceWorker.enabled = true;

// WebSocket relay
config.websocket.enabled = true;

// Logging level (off, error, warn, info, verbose)
config.logging.level = 'info';

// Session persistence
config.session.persistent = true;
```

#### Custom Target URL

Change the default GeForce NOW URL:

```javascript
config.target.defaultUrl = 'https://play.geforcenow.com';
```

Or set in `.env`:
```env
TARGET_URL=https://play.geforcenow.com
```

#### Rewrite Rules

Customize which HTML attributes to rewrite:

```javascript
config.rewriting.htmlAttributes = [
  'src', 'href', 'action', 'data-src', 'poster', ...
];
```

Add custom CSS URL patterns:

```javascript
config.rewriting.cssUrlPatterns = [
  /url\(['"]?([^'")]+)['"]?\)/gi,
  // Add your custom patterns here
];
```

## Module Descriptions

### 1. Rewriter Module (`src/rewriter.js`)

**Purpose**: Core URL and content rewriting engine

**Capabilities**:
- HTML attribute rewriting (src, href, action, etc.)
- CSS url() declaration rewriting
- JavaScript fetch/XHR/WebSocket URL rewriting
- Inline script rewriting
- Context-aware URL resolution
- Preserves query parameters and URL fragments

**Usage Example**:
```javascript
import { rewriteHtml, rewriteUrl } from './src/rewriter.js';

const rewrittenHtml = rewriteHtml(htmlContent, baseUrl);
const proxiedUrl = rewriteUrl('https://example.com/path', baseUrl);
```

### 2. WebSocket Relay (`src/ws-relay.js`)

**Purpose**: Bidirectional WebSocket proxy

**Capabilities**:
- Full message relay (client ↔ target)
- Connection lifecycle management
- Keep-alive ping/pong
- Connection statistics tracking
- WebRTC relay scaffolding (TODO)

**Endpoint**: `/ws-proxy?target=wss://target.url`

### 3. Auth Middleware (`src/auth-middleware.js`)

**Purpose**: Session and authentication management

**Capabilities**:
- Cookie domain rewriting
- Session persistence
- CSRF protection
- Automatic token refresh
- Request logging

**Features**:
- Rewrites cookies from target domain to proxy domain
- Maintains login state across browser sessions
- Auto-refreshes tokens before expiry

### 4. Service Worker (`public/service-worker.js`)

**Purpose**: Comprehensive client-side request interception

**Capabilities**:
- Intercepts ALL fetch/XHR requests
- Routes requests through proxy automatically
- Prevents direct origin leaks
- Handles WebSocket upgrade detection

**Installation**: Automatically injected by the rewriter when enabled

## Testing

### Manual Testing

1. **Test proxy loading**:
   ```bash
   curl http://localhost:5000/api/health
   ```

2. **Test GeForce NOW access**:
   - Open `http://localhost:5000` in your browser
   - Click "Launch" with default URL
   - Check developer console for rewrite logs

3. **Test session persistence**:
   - Log in to GeForce NOW through the proxy
   - Close and reopen the browser
   - Session should be maintained

### Automated Testing

A basic test script is included:

```bash
npm test
```

**Tests validate**:
- Proxy server starts successfully
- URL rewriting works correctly
- Session management functions properly
- WebSocket relay accepts connections

## Troubleshooting

### Common Issues

#### 1. **GeForce NOW Won't Load**

**Symptoms**: Blank iframe or connection errors

**Possible Causes**:
- CORS policy blocking
- iframe embedding restrictions
- Target server blocking proxy

**Solutions**:
- Check browser console for errors
- Verify service worker is registered
- Check proxy logs for failed requests
- Try accessing `/api/health` to verify proxy is running

#### 2. **Login Not Persisting**

**Symptoms**: Logged out after page refresh

**Possible Causes**:
- Session persistence disabled
- Cookies not being rewritten correctly
- Session secret mismatch

**Solutions**:
- Ensure `config.session.persistent = true`
- Check `config.cookies.rewriteDomains = true`
- Verify SESSION_SECRET is set in `.env`

#### 3. **WebSocket Connection Failures**

**Symptoms**: Real-time features not working

**Possible Causes**:
- WebSocket relay disabled
- Incorrect WS proxy endpoint
- Target server blocking WebSocket connections

**Solutions**:
- Ensure `config.websocket.enabled = true`
- Check developer console logs (WebSocket tab)
- Verify `/ws-proxy` endpoint is accessible

#### 4. **Resources Loading from Direct Origins**

**Symptoms**: Requests bypassing the proxy

**Possible Causes**:
- Service worker not registered
- URL rewriting incomplete
- Cached old service worker

**Solutions**:
- Verify service worker registration in console
- Clear browser cache and refresh
- Check `config.serviceWorker.enabled = true`
- Unregister old service workers in DevTools

## Development TODOs

### High Priority

- [ ] **Advanced HTML/CSS/JS Rewriting**: Implement AST-based JavaScript rewriting for better coverage
- [ ] **Full WebRTC Relay**: Complete WebRTC data channel relay for advanced streaming protocols
- [ ] **Request/Response Caching**: Add intelligent caching layer to improve performance
- [ ] **Rate Limiting**: Implement rate limiting to prevent abuse

### Medium Priority

- [ ] **Enhanced Session Management**: Auto-reauth and advanced token refresh logic
- [ ] **Metrics Dashboard**: Real-time monitoring of proxy performance and connections
- [ ] **Dynamic Content Detection**: Better handling of obfuscated/minified JavaScript
- [ ] **Multi-user Isolation**: Support concurrent sessions with proper isolation

### Low Priority

- [ ] **Traffic Analysis**: Latency monitoring and connection debugging tools
- [ ] **Custom Rewrite Rules UI**: Web interface for configuring rewrite patterns
- [ ] **Proxy Chain Support**: Support proxying through additional proxy layers

## Known Limitations

1. **WebRTC Relay**: Currently scaffolded but not fully implemented. Full WebRTC requires:
   - ICE candidate exchange
   - SDP offer/answer relay
   - Data channel proxy
   - Media stream relay (complex)

2. **iframe Embedding**: Some sites (including GeForce NOW) may block iframe embedding via `X-Frame-Options` headers. The proxy attempts to handle this but full support depends on target site policies.

3. **Service Worker Scope**: Service workers cannot intercept WebSocket upgrades directly. JavaScript rewriting is used to redirect WS connections.

4. **CORS Restrictions**: Cross-origin policies may limit certain operations. Configure `config.cors` appropriately for your use case.

## Security Considerations

⚠️ **Important**: This is a development proxy tool. For production use:

1. **Change SESSION_SECRET**: Use a strong, random secret
2. **Enable HTTPS**: Configure TLS certificates
3. **Restrict CORS**: Limit allowed origins in `config.cors`
4. **Enable Rate Limiting**: Implement request throttling
5. **Audit Dependencies**: Regularly update packages for security patches

## Contributing

Contributions welcome! Areas for improvement:

- Enhanced JavaScript rewriting (AST-based)
- Full WebRTC implementation
- Additional test coverage
- Performance optimizations
- Documentation improvements

## License

MIT License - Feel free to use and modify for your projects.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review server logs and developer console
3. Open an issue with detailed error messages and logs

---

**Built with**: Node.js, Express, cheerio, ws, and ❤️
