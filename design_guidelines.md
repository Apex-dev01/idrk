# GeForce NOW Proxy - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Material Design) with Gaming Platform Influence

**Justification:** This is a developer/gaming tool requiring high usability and clear information hierarchy. We'll draw from Material Design for robust component patterns while incorporating visual principles from modern gaming platforms (Discord, Steam, GeForce NOW itself) to create a polished, professional technical interface.

**Key Design Principles:**
1. **Clarity First:** Every status, error, and control must be immediately understandable
2. **Gaming Context:** Visual language that resonates with gamers while maintaining professionalism
3. **Technical Transparency:** Developer tools and debugging info should be accessible but not cluttered
4. **Performance-Focused:** Minimal animations, efficient layouts

---

## Core Design Elements

### A. Typography

**Font Families:**
- Primary: Inter or Roboto (via Google Fonts CDN)
- Monospace: JetBrains Mono or Fira Code for technical output/logs

**Hierarchy:**
- Main Title (Launcher Header): text-3xl, font-bold
- Section Headers: text-xl, font-semibold
- Body Text: text-base, font-normal
- Technical/Status Text: text-sm, font-mono
- Error Messages: text-sm, font-medium
- Button Labels: text-sm, font-semibold, uppercase tracking-wide

---

### B. Layout System

**Spacing Units:** Tailwind units of 3, 4, 6, 8, and 12 for consistent rhythm
- Compact spacing: p-3, gap-3 (form controls, status bars)
- Standard spacing: p-4, gap-4, m-6 (cards, sections)
- Generous spacing: p-8, gap-8, m-12 (main containers, section breaks)

**Container Strategy:**
- Main Application Container: max-w-7xl mx-auto px-6
- Launcher Panel: max-w-4xl mx-auto
- Status/Log Panels: Full-width with max-w-full
- Control Sections: Contained widths with clear visual separation

---

### C. Component Library

#### 1. Main Launcher Interface

**Layout Structure:**
- Header Bar (h-16): App title/logo, status indicator, settings button
- Control Panel (above iframe): URL input, launch controls, session management
- Main Display Area: GeForce NOW iframe container (min-h-screen minus header/controls)
- Developer Console (collapsible): Logs, connection status, debugging info

**Control Panel Components:**
- URL Input Field: Full-width with prefix label "Target URL:", rounded borders, prominent focus states
- Action Button Group: Horizontal row with gap-3
  - Primary Launch Button: Large, prominent (px-6 py-3)
  - Secondary Reload Button: Standard size
  - Settings/Override Button: Icon with tooltip
- Status Indicator Bar: Horizontal strip showing connection state, session info

#### 2. Status & Feedback Components

**Connection Status Badge:**
- Inline indicator with icon + text
- States: Connecting, Connected, Disconnected, Error
- Positioned in header bar, right-aligned

**Loading Overlay:**
- Centered spinner with status text
- Semi-transparent backdrop over iframe area
- Progress indicator for multi-stage loading

**Error Display Panel:**
- Prominent alert box with icon
- Error title + detailed message
- Action buttons (Retry, Check Logs, Reset Session)
- Expandable details section for technical info

**Success Notifications:**
- Toast-style notifications in top-right
- Auto-dismiss with manual close option
- Stack multiple notifications with gap-3

#### 3. Developer Tools Section

**Console Panel (Collapsible):**
- Toggle button in header bar
- Slide-down/slide-up panel (max-h-96, overflow-y-auto)
- Monospace text output
- Tabs: Connection Logs, URL Rewrites, Session Tokens, WebSocket Activity
- Clear logs button

**Log Entry Format:**
- Timestamp prefix (text-xs, opacity-70)
- Log level badge (INFO, WARN, ERROR)
- Message content (text-sm, font-mono)
- Alternating subtle background for readability

#### 4. Configuration Override Panel

**Settings Modal/Drawer:**
- Modal overlay or slide-in drawer from right
- Form layout with labeled sections
- Input fields for:
  - Custom target URL
  - Proxy options toggle switches
  - Debug logging level dropdown
  - Session persistence controls
- Save/Cancel buttons at bottom
- Reset to defaults option

#### 5. Session Management Controls

**Session Info Card:**
- Compact card in control panel
- Shows: Session ID, Login status, Duration
- Quick actions: Reload session, Clear cookies, Force logout
- Positioned above or beside launch controls

---

### D. Interactive States & Behaviors

**Button States:**
- Default: Solid with subtle shadow
- Hover: Slightly elevated (transform scale-105 or subtle shadow increase)
- Active: Pressed appearance (transform scale-95)
- Disabled: Reduced opacity, no pointer interaction

**Input Fields:**
- Default: Clear border, subtle background
- Focus: Prominent border, no background change
- Error: Red border, error icon, helper text below
- Disabled: Reduced opacity, different cursor

**Iframe Container:**
- Loading state: Skeleton placeholder or loading animation
- Loaded state: Full embedded content, no visible borders
- Error state: Error message centered with retry action

---

### E. Animations

**Use Very Sparingly:**
- Loading spinners: Smooth rotation
- Modal/drawer transitions: Slide-in (200ms)
- Toast notifications: Fade-in from top (150ms)
- No hover animations, no scroll animations, no parallax effects

---

## Page Layout Specifications

### Main Application Layout

**Header Section (Fixed/Sticky):**
- Height: h-16
- Layout: Flex row, items-center, justify-between
- Left: App logo/title
- Center: Connection status badge
- Right: Settings icon button, developer console toggle

**Control Panel:**
- Padding: p-6
- Layout: Vertical stack with gap-4
- Components: URL input + launch controls → Session info → Status messages

**Main Content (Iframe Container):**
- Full remaining viewport height (calc-based or flex-1)
- No padding/margin around iframe
- Full-width, full-height embedded content
- Background loading state before iframe loads

**Developer Console (Collapsible):**
- Slides down from header
- Max height: max-h-96 with overflow-y-auto
- Tabbed interface for different log types
- Sticky tab bar within console

---

### Responsive Behavior

**Desktop (lg and up):**
- Full horizontal layout as described
- Developer console slides down from top
- Settings modal appears centered

**Tablet (md):**
- Condense control panel (stack buttons vertically if needed)
- Maintain iframe prominence
- Settings as drawer from right

**Mobile (base):**
- Header collapses to hamburger menu
- Control panel becomes collapsible section above iframe
- Settings and console as full-screen overlays
- Launch button remains prominently accessible

---

## Visual Hierarchy Principles

1. **Launch Action is Primary:** Largest, most prominent button
2. **Status Information is Secondary:** Always visible but not distracting
3. **Developer Tools are Tertiary:** Hidden by default, accessible when needed
4. **Iframe Content is Focus:** Once loaded, takes full attention with minimal chrome

---

## Error Handling UI Patterns

**Graceful Degradation:**
- If iframe fails: Show detailed error in main content area with troubleshooting steps
- If WebSocket fails: Non-blocking notification, retry mechanism
- If session expires: Modal overlay prompting re-authentication

**User Feedback:**
- Optimistic UI: Show loading states immediately on action
- Clear error messages: No generic "Something went wrong"
- Actionable next steps: Every error includes a retry or fix option

---

## Images

**Logo/Branding:** Small app logo in header (h-8 to h-10), optional GeForce NOW integration badge

**No Hero Image:** This is a functional tool, not a marketing page. The iframe content IS the hero.

**Icons:** Use Heroicons via CDN for all UI icons (status indicators, buttons, navigation)