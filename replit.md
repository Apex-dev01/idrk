# GeForce NOW Proxy

## Overview

This is a comprehensive proxy server for the GeForce NOW cloud gaming platform. The application provides a full-stack solution with advanced HTTP/HTML/JS/CSS rewriting, service worker injection for request interception, WebSocket relay capabilities, and session management. The frontend is built with React and TypeScript using shadcn/ui components with a gaming-focused Material Design aesthetic, while the backend uses Express.js with Node.js to handle proxy operations, URL rewriting, and connection management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query for server state management
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens

**Design System:**
- Material Design influence with gaming platform aesthetics
- Custom color system using HSL values with CSS variables for theming
- Typography: Inter/Roboto for UI, JetBrains Mono for technical output
- Consistent spacing using Tailwind's spacing units (3, 4, 6, 8, 12)

**Component Architecture:**
- Modular UI components in `client/src/components/` directory
- Feature-based page components in `client/src/pages/`
- Reusable shadcn/ui primitives in `client/src/components/ui/`
- Custom hooks for shared logic (mobile detection, toast notifications)

**Key Frontend Features:**
- Proxy launcher interface with connection status monitoring
- Developer console with categorized logging (connection, rewrite, session, websocket)
- Settings panel for proxy configuration
- Session information display with duration tracking
- Error handling with detailed technical output
- Loading states with progress indicators

### Backend Architecture

**Technology Stack:**
- Express.js server with TypeScript
- Node.js runtime environment
- Drizzle ORM configured for PostgreSQL (not currently used but scaffolded)
- Session management with express-session
- Cookie parsing and rewriting capabilities

**Proxy Engine Components:**

1. **URL Rewriting Module** (`src/rewriter.js`):
   - Context-aware rewriting for HTML, CSS, JavaScript
   - Cheerio-based HTML parsing and manipulation
   - Inline script and style rewriting
   - Configurable patterns for different content types
   - Handles relative and absolute URLs

2. **WebSocket Relay** (`src/ws-relay.js`):
   - Bidirectional WebSocket proxying
   - Connection management and message relay
   - WebRTC scaffolding for future data channel support
   - Automatic connection cleanup

3. **Authentication Middleware** (`src/auth-middleware.js`):
   - Session persistence and management
   - Cookie domain rewriting from GeForce NOW to proxy domain
   - CSRF protection mechanisms
   - Token refresh capabilities

4. **Service Worker Injection** (`public/service-worker.js`):
   - Intercepts all network requests from the client
   - Routes fetch/XHR/WebSocket requests through proxy
   - Prevents direct connections to GeForce NOW origin
   - Handles request/response transformation

**Configuration System:**
- Centralized configuration in `config/index.js`
- Environment variable support via `.env`
- Configurable logging levels and categories
- Proxy behavior customization (CORS, trusted domains, rewrite rules)

**Request Flow:**
1. Client request → Service Worker intercepts
2. Service Worker routes to proxy endpoint (`/proxy/*`)
3. Express middleware applies auth/session handling
4. Rewriter transforms URLs in request
5. Proxy forwards to GeForce NOW
6. Response received and rewritten
7. Response sent back to client through proxy chain

### Data Storage

**Current Implementation:**
- In-memory storage using `MemStorage` class
- User data structure with id, username, password fields
- Session data managed by express-session (in-memory by default)

**Database Configuration (Prepared but Not Active):**
- Drizzle ORM configured for PostgreSQL
- Connection string expected via `DATABASE_URL` environment variable
- Schema defined in `shared/schema.ts` with users table
- Migration support via drizzle-kit
- The application can be extended to use PostgreSQL by adding the database and running migrations

### External Dependencies

**Third-Party Services:**
- GeForce NOW cloud gaming platform (`play.geforcenow.com`) - Primary proxy target
- Related NVIDIA domains (`*.nvidia.com`, `*.nvidiagrid.net`)
- Google Fonts CDN for Inter, Roboto, and JetBrains Mono fonts

**Key NPM Packages:**
- Express and middleware (cors, cookie-parser, express-session)
- WebSocket (`ws`) for WebSocket relay functionality
- Cheerio for HTML parsing and manipulation
- node-fetch for HTTP requests
- React ecosystem (@tanstack/react-query, wouter)
- Radix UI primitives for accessible components
- Tailwind CSS and related tooling

**Build and Development Tools:**
- Vite for frontend bundling and HMR
- esbuild for backend bundling
- TypeScript compiler for type checking
- Replit-specific plugins for development environment integration

**Session Storage:**
- Default: In-memory session store (development)
- Production-ready option: connect-pg-simple (PostgreSQL session store) - installed but not configured
- Session configuration includes secure cookies, domain rewriting, and rolling sessions