# Design Improvements — Field Service Management System

---

## Document Purpose

Concrete, prioritized recommendations to bring the FSM system UI from functional to portfolio-quality. Each recommendation includes rationale, implementation approach, and effort estimate.

---

## Priority Legend

| Icon | Priority | Timeline |
|---|---|---|
| 🔴 P0 | Critical — blocks launch | Before MVP |
| 🟡 P1 | Important — significantly improves UX | MVP or v1.1 |
| 🟢 P2 | Nice to have — portfolio polish | v1.2+ |
| ⚪ P3 | Future — aspirational | v2+ |

---

## 1. Design System Recommendations

### 1.1 🔴 Unified Design Token System

**Problem:** Frappe (Bootstrap) and React (Tailwind) use different design tokens, creating visual fragmentation.

**Solution:** Create a shared `design-tokens.css` file consumed by both apps:

```css
/* Shared tokens — source of truth */
--fsm-primary: #2490EF;
--fsm-primary-hover: #1B7ACD;
--fsm-success: #2E7D32;
--fsm-warning: #F9A825;
--fsm-danger: #D32F2F;
--fsm-bg: #F4F5F6;
--fsm-surface: #FFFFFF;
--fsm-text: #1F272E;
--fsm-text-secondary: #687178;
--fsm-border: #D1D5DB;
--fsm-radius: 6px;
--fsm-font: 'Inter', system-ui, sans-serif;
```

**Effort:** Medium (2-3 days to audit all components, create token file, swap hardcoded values).

### 1.2 🟡 Component Library Standardization

**Problem:** Inconsistent components across Frappe and React (buttons, badges, cards, modals).

**Solution:** Implement a shared component specification (not an actual component library — that would couple the apps). Document in a living `COMPONENT_SPEC.md`:

| Component | Frappe Implementation | React Implementation | Notes |
|---|---|---|---|
| Primary Button | `.btn-primary` | Tailwind `bg-[--fsm-primary] text-white px-4 py-2 rounded-[--fsm-radius]` | Match height (36px), shadow (none), hover state |
| Badge | `.badge` | Custom `.badge` class | 4 size variants: dot, small (12px), medium (14px), large (16px) |
| Card | `.frappe-card` | Tailwind `bg-white rounded-[--fsm-radius] shadow-sm p-4` | Consistent padding + border |
| Modal | `.modal-dialog` | Headless UI `<Dialog>` | Same overlay (rgba(0,0,0,0.5)), same animation |
| Toast | `.alert` custom | Sonner or custom | Position: top-center, auto-dismiss: 5s, action button optional |
| Table | `.table` | TanStack Table + Tailwind | Match Frappe header bg, striped rows, hover state |
| Form Input | `.form-control` | Tailwind `border border-[--fsm-border] rounded-[--fsm-radius] p-2` | Match height (36px), focus ring (2px --fsm-primary), label above |
| Tabs | `.nav-tabs` | Radix Tabs | Match Frappe's active tab indicator (bottom border) |
| Dropdown | `.dropdown-menu` | Radix Dropdown Menu | Match Frappe's styling |

**Effort:** Medium (2 days to document; ongoing enforcement via design reviews).

### 1.3 🟡 Status Badge System

**Problem:** Status indicators are inconsistent between Frappe DocTypes and React cards.

**Solution:** Unified status badge color map:

```
Work Order Status:
  Open        → Gray (#687178) with outlined badge
  Assigned    → Blue (#2490EF) with filled badge
  In Progress → Amber (#F9A825) with filled badge + animated pulse icon
  Completed   → Green (#2E7D32) with filled badge + checkmark
  Billed      → Teal (#00897B) with filled badge
  Closed      → Dark gray (#37474F) with filled badge

Technician Status:
  Available   → Green
  On Job      → Amber (pulsing)
  Offline     → Gray
  Leave       → Purple (#7B1FA2)

SLA Status:
  On Track    → Green #2E7D32 + text "On Track" + ✓ icon
  At Risk     → Amber #F9A825 + text "At Risk" + ⚠ icon
  Breached    → Red #D32F2F + text "Breached" + ✗ icon (with animation)
```

**Effort:** Low (half-day to implement badge system).

---

## 2. Component Library Suggestions

### 2.1 🟡 Repurpose Frappe's Built-in Components

**Problem:** Building everything custom in React duplicates Frappe's UI effort.

**Solution:** Use Frappe's native UI where possible:
- **Frappe forms** for CRUD operations on DocTypes (technician, customer asset, inventory)
- **Frappe list views** for data tables (with custom columns)
- **Frappe report builder** for admin reports
- Reserve React for **high-interaction custom UI** only (dispatch board, timeline, real-time components)

**Effort:** Low (architectural decision, reduces React scope).

### 2.2 🟢 React-Specific Components

**Problem:** Frappe lacks certain high-interaction components needed for the dispatch board.

**Solution:** Build custom React components for:
- **Drag-and-Drop Timeline**: Based on `@hello-pangea/dnd` (active fork of react-beautiful-dnd). Each hour slot is a droppable; each WO card is a draggable.
- **Technician Row**: Horizontal timeline with job cards positioned by time. Show break indicators (lunch). Show availability gaps as hashed zones.
- **Priority Group Header**: Collapsible section for Emergency / High / Medium / Low WOs in the unassigned panel.
- **SLA Countdown Timer**: Live-updating timer that changes color at 75% and 100% of SLA threshold. Pauses when job is In Progress.
- **Real-Time Notification**: Browser Notification API for SLA breaches + status changes. Sounds optional.
- **Activity Feed**: Right sidebar showing recent status changes, notes, and system events in chronological order.

**Effort:** High (1-2 weeks for dispatch board components).

---

## 3. Navigation Patterns

### 3.1 🔴 Standardized Navigation Structure

**Problem:** No clear navigation hierarchy. React dashboard exists separately from Frappe's sidebar.

**Solution:** Implement a unified navigation:

```
[Frappe Navbar (top): Logo | Search | User Menu | Notifications]

[Frappe Sidebar (left)]   [Main Content Area]
  ─ Dashboard              [Content fills remaining width]
  ─ Work Orders
  ─ Technicians
  ─ Customers
  ─ Assets
  ─ Inventory
  ─ Reports
  ─ Settings
```

- **Dispatcher role**: Default opens to Dispatch Dashboard.
- **Technician role**: Sidebar hidden; uses bottom tab bar instead.
- **Admin role**: Default opens to Admin Dashboard.
- **Customer portal**: Separate app with its own navigation (no Frappe sidebar).

### 3.2 🔴 Keyboard-Shortcut-Driven Navigation for Dispatchers

**Problem:** Dispatchers are power users who interact with the system hundreds of times per day. Every click adds friction.

**Solution:** Implement a keyboard shortcut system:

| Shortcut | Action | Visual Feedback |
|---|---|---|
| `N` | New Work Order | Opens WO creation form |
| `/` or `Ctrl+K` | Command palette | Sliding search + actions panel |
| `F` | Focus search | Search bar highlights |
| `R` | Refresh data | Brief shimmer on board |
| `Esc` | Close modal / deselect | Modal closes or selection clears |
| `1-4` | Filter by priority | Active filter badge appears |
| `Ctrl+Enter` | Submit current form | Button pulses on success |
| `?` | Show keyboard cheat sheet | Modal overlay with all shortcuts |

**Effort:** Medium (3-5 days to implement command palette + keyboard bindings).

### 3.3 🟡 Breadcrumb Trails

**Problem:** Deep modal stacks lose context. No breadcrumbs anywhere.

**Solution:** Add breadcrumbs to all pages:

```
Dashboard  >  Work Orders  >  WO-2026-06-0042  >  Edit
```

- Use Frappe's existing breadcrumb style (small text, `>` separator, clickable segments).
- Last segment = current page (non-clickable, bold).
- Modal breadcrumbs: show parent context in the modal header.

---

## 4. Layout Improvements

### 4.1 🔴 Dispatch Board Layout (960-1440px Responsive)

**Problem:** Current layout is fixed-width. Doesn't adapt to different screen sizes.

**Solution:** Responsive dispatch board layout:

```
Desktop (≥1280px):
┌──────────────────────────────────────────────────────────┐
│ [Unassigned WOs - 320px] │ [Technician Timeline - flex] │
│ ┌────────────────────┐   │ ┌──────────────────────────┐ │
│ │ Emergency (2)      │   │ │ Tech Row 1 │ ██ ██ ██   │ │
│ │ WO-001 ...         │   │ │ Tech Row 2 │ ██ ██      │ │
│ │ WO-002 ...         │   │ │ Tech Row 3 │ ██ ██ ██ ██│ │
│ │ High (4)           │   │ │ ...                       │ │
│ │ ...                │   │ │                          │ │
│ └────────────────────┘   │ └──────────────────────────┘ │
└──────────────────────────────────────────────────────────┘

Tablet (768-1279px):
┌──────────────────────────────┐
│ [Tab: Unassigned | Timeline] │
│                              │
│ Tab = Unassigned active      │
│ ┌────────────────────────┐   │
│ │ Emergency (2)          │   │
│ │ WO-001 ...             │   │
│ │ WO-002 ...             │   │
│ │ ...                    │   │
│ └────────────────────────┘   │
│                              │
│ Tab = Timeline active        │
│ ┌────────────────────────┐   │
│ │ Tech Row 1 │ ██ ██    │   │
│ │ Tech Row 2 │ ██       │   │
│ │ ...                  │   │
│ └────────────────────────┘   │
└──────────────────────────────┘

Mobile (<768px):
┌──────────────────┐
│ [WO List - full] │
│ ┌──────────────┐ │
│ │ WO-001       │ │
│ │ Customer A   │ │
│ │ 🔴 SLA: 45min│ │
│ │ [Assign ▾]   │ │
│ └──────────────┘ │
│ ┌──────────────┐ │
│ │ WO-002       │ │
│ │ ...          │ │
│ └──────────────┘ │
└──────────────────┘
```

**Key layout decisions:**
- Left panel (unassigned WOs) is fixed 320px on desktop, collapsible.
- Right panel (timeline) fills remaining width, horizontally scrollable within each row.
- Technician rows have fixed height (72px) with job cards absolutely positioned by time.
- Time axis at top of timeline (6:00 AM - 6:00 PM default, configurable).
- Current time indicator: vertical red line that updates every minute.

### 4.2 🟡 Technician Mobile Layout

**Problem:** No dedicated mobile layout for technicians (using same web views).

**Solution:** Bottom-anchored mobile layout:

```
┌──────────────────────┐
│ [Header: WO Title]   │  ← Compact, 40px height
│                      │
│ Customer: ABC Corp   │
│ Address: 123 Main St │  ← Scrollable content area
│ Issue: AC not ...    │
│ Scheduled: 10:00-12:00│
│                      │
│ ⏱ Timer: 00:42:15   │  ← Live timer during active job
│                      │
│ ┌──────────────────┐ │
│ │ Parts Used (2)   │ │  ← Expandable sections
│ └──────────────────┘ │
│ ┌──────────────────┐ │
│ │ Notes & Photos   │ │
│ └──────────────────┘ │
│                      │
├──────────────────────┤  ← Bottom action bar (safe area)
│ [Notes] [Parts] [✓] │  ← Primary actions in thumb zone
└──────────────────────┘
```

**Key decisions:**
- Header: 40px (compact).
- Action bar: fixed bottom, 56px height + safe area inset.
- Timer: prominent during active job, pulses.
- Expandable sections: Parts, Notes collapse to save space.
- FAB (Floating Action Button) for "Complete Job" only.

### 4.3 🟡 Admin Dashboard Layout

```
┌──────────────────────────────────────────┐
│ Key Metrics Row (4 cards, equal width)   │
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────────┐ │
│ │Open  │ │Active│ │Unin- │ │Low Stock │ │
│ │WOs   │ │Techs │ │voiced│ │Items     │ │
│ │ 12   │ │ 8    │ │ 3    │ │ 2 ⚠     │ │
│ └──────┘ └──────┘ └──────┘ └──────────┘ │
│                                          │
│ Charts Row (2 columns, equal width)      │
│ ┌──────────────────┐ ┌──────────────────┐│
│ │ WOs by Status    │ │ Revenue/Week     ││
│ │ (Doughnut chart) │ │ (Line chart)     ││
│ └──────────────────┘ └──────────────────┘│
│                                          │
│ Tables Row (2 columns, equal width)      │
│ ┌──────────────────┐ ┌──────────────────┐│
│ │ Recent WOs       │ │ SLA Alerts       ││
│ │ (last 5, compact)│ │ (prioritized)    ││
│ └──────────────────┘ └──────────────────┘│
└──────────────────────────────────────────┘
```

---

## 5. Mobile-First Considerations

### 5.1 🔴 Workforce Mobile Strategy

**Problem:** No dedicated mobile app. Technicians use mobile web which has limitations.

**Recommendations:**
1. **MVP**: Mobile web with service worker for offline caching and IndexedDB for offline action queue.
2. **v1.1**: PWA (Progressive Web App) with install prompt, push notifications for new assignments.
3. **v2**: React Native app for push notifications, GPS background tracking, and native camera performance.

### 5.2 🟡 Mobile Navigation Pattern

**Problem:** Frappe sidebar doesn't work on mobile.

**Solution:** Bottom tab bar for technician portal:

```
┌──────────────────────────────────────┐
│                                      │
│           MAIN CONTENT               │
│                                      │
│                                      │
├──────────────────────────────────────┤
│ 📋 Jobs  |  🗓 Schedule  |  👤 Profile │
└──────────────────────────────────────┘
```

- Fixed bottom nav, 56px height.
- Active tab highlighted with primary color + icon.
- Job count badge on Jobs tab.
- Notification dot on Schedule tab if new assignment.

### 5.3 🟢 One-Handed Operation Zones

**Problem:** Primary actions placed at top of screen, unreachable on large phones.

**Solution:** Place all primary technician actions in the lower third of the screen (thumb zone):

```
Reachability Map (iPhone 14 Pro Max):
┌──────────────────┐
│ 🔴 Hard to reach │  Top 30% — nav, back, info
│                  │
│ 🟡 Stretch       │  Middle 40% — scrollable content
│                  │
│ 🟢 Thumb zone    │  Bottom 30% — primary actions
│ [Notes][Parts][] │
│ [Complete Job]   │
└──────────────────┘
```

---

## 6. Accessibility Improvements

### 6.1 🔴 High-Priority WCAG Fixes

| WCAG Criterion | Fix | Implementation |
|---|---|---|
| 1.4.1 Use of Color | Add text labels + icons to SLA badges | `<span class="slab-badge sl-breach"><svg>✗</svg> Breached (45m ago)</span>` |
| 2.1.1 Keyboard | Drag-and-drop keyboard alternative | Tab to select → Enter to assign → dropdown target picker |
| 2.4.7 Focus Visible | CSS focus ring | `*:focus-visible { outline: 3px solid #2490EF; outline-offset: 2px; }` |
| 4.1.2 ARIA roles | Custom components need roles | Drag container: `role="application"`, WO list: `role="listbox"`, cards: `role="option"` |
| 1.3.1 Semantics | Use proper HTML elements | WO cards: `<article>` with `<h3>` for WO ID, `<p>` for description |
| 2.3.3 Animation | `prefers-reduced-motion` | `@media (prefers-reduced-motion: reduce) { .card { transition: none; } }` |

### 6.2 🟡 Accessible Drag-and-Drop (Critical Pattern)

**Problem:** Drag-and-drop is inherently inaccessible. We need a parallel accessible interaction model.

**Solution:** Accessible DnD fallback:

```html
<!-- Standard drag card -->
<div
  draggable="true"
  role="option"
  aria-label="Work Order WO-001 for Customer ABC Corp, Priority Emergency, 45 minutes until SLA breach"
  tabindex="0"
>
  ...
</div>

<!-- Keyboard: when card is focused, user can: -->
<!-- Tab: move to next card -->
<!-- Enter: select card (visually picked up) -->
<!-- Shift+Tab: move to technician rows -->
<!-- Enter: drop on focused technician -->
<!-- Esc: cancel pick-up -->

<!-- Screen reader announcement: -->
<!-- "Picked up WO-001. Use Tab to select a technician row and Enter to assign." -->
<!-- "Assigned WO-001 to Tony the Technician. Press Escape to focus the board." -->
```

**Effort:** Medium (2-3 days to implement accessible DnD + test with screen readers).

### 6.3 🟢 Screen Reader Announcements for Real-Time Updates

**Problem:** Polling updates happen silently. Screen reader users won't know about status changes.

**Solution:** Use `aria-live` regions:

```html
<!-- Polite region for non-critical updates -->
<div aria-live="polite" aria-atomic="true" class="sr-only">
  <!-- Updated via JS on each poll -->
  "Technician Tony started WO-001 at 10:32 AM."
  "WO-002 has breached its SLA target."
  "New work order assigned: WO-003 for Customer XYZ Corp."
</div>

<!-- Assertive region for critical alerts -->
<div aria-live="assertive" aria-atomic="true" class="sr-only">
  <!-- Only for SLA breaches -->
  "Alert: 3 work orders have breached SLA. Open the SLA panel for details."
</div>
```

---

## 7. Visual Hierarchy Improvements

### 7.1 🔴 Typography Scale

**Problem:** No consistent type scale. All text is 14px (Frappe system default).

**Solution:** Implement a 4-step type scale:

```
Level   | Size  | Weight | Usage
--------|-------|--------|---------------------------
Display | 28px  | Bold   | Page titles, empty state headings
Title   | 20px  | SemiB  | Section headers, modal titles
Body    | 14px  | Regular| Main content, table cells, card text
Caption | 12px  | Regular| Metadata, timestamps, badges
Small   | 11px  | Medium | SLA countdown, status labels (cards)
```

- Line height: 1.4 (body), 1.2 (display/title).
- Color: `--fsm-text` for body, `--fsm-text-secondary` for caption/small.

### 7.2 🟡 Card Information Hierarchy

**Problem:** Work order cards show all information at equal weight.

**Solution:** Visual hierarchy for WO cards:

```
┌─────────────────────────────────┐
│ 🔴 WO-2026-06-0042    ⏱ 0:45   │ ← Top: ID + SLA timer (high contrast)
│ ABC Corp — 123 Main St          │ ← Middle: Customer + site (semi-bold)
│ "AC unit not cooling"           │ ← Below: Issue description (truncated 2 lines, muted)
│ ┌───┐ ┌─────┐ ┌─────────────┐  │ ← Bottom row: icon + metadata
│ │🔧 │ │Repair│ │ 10:00-12:00 │  │
│ └───┘ └─────┘ └─────────────┘  │
└─────────────────────────────────┘
```

**Visual weight distribution:** 60% priority/ID, 25% customer, 15% metadata.

### 7.3 🟡 Color Psychology in Status

**Problem:** Colors used without psychological consideration. Green means "good" but doesn't distinguish between "assigned" and "completed."

**Solution:** Use color to convey emotional state, not just status:

| Color | Meaning | Used For |
|---|---|---|
| Blue | Neutral, informative | Assigned, Open, default states |
| Green | Success, completion | Completed, Billed, SLA On Track |
| Amber | Caution, attention needed | At Risk, In Progress (active) |
| Red | Urgency, error | SLA Breached, Emergency priority, errors |
| Gray | Disabled, inactive | Closed, Offline, empty states |
| Purple | Special | Leave, warranty flag |

### 7.4 🟡 Information Density Controls

**Problem:** Some dispatchers want dense view (many WOs at once); others prefer spacious.

**Solution:** Add density toggle to dispatch board:

```
[Density: Compact | Comfortable | Spacious]

Compact: 48px card height, show ID + customer + timer only (no description)
Comfortable (default): 72px card height, show ID + customer + truncated description
Spacious: 96px card height, show all fields with extra padding
```

- Stored in user preferences (Frappe User field or localStorage).
- Affects both unassigned panel and timeline cards.

---

## 8. Implementation Roadmap

| Phase | Items | Effort | Impact |
|---|---|---|---|
| **Phase 1: Foundation (Pre-MVP)** | Unified design tokens, status badge system, typography scale, layout responsive breakpoints, empty states, loading skeletons | 1 week | 60% of UX quality |
| **Phase 2: Interaction (MVP)** | Keyboard shortcuts, accessible DnD fallback, breadcrumbs, notification system, density controls | 1 week | 25% of UX quality |
| **Phase 3: Polish (v1.1)** | Frappe component mapping, mobile bottom nav, screen reader announcements, reduced motion, color contrast audit | 1 week | 10% of UX quality |
| **Phase 4: Advanced (v2)** | PWA for technicians, GPS tracking UI, customer portal, auto-suggest UI, advanced reporting charts | 2-3 weeks | 5% of UX quality |

---

## 9. Portfolio Impact Notes

These design decisions specifically demonstrate skills recruiters look for:

| Skill | Demonstrated By |
|---|---|
| **Design Systems** | Token architecture, component specifications, cross-framework consistency |
| **Accessibility** | WCAG audit, accessible drag-and-drop fallback, ARIA implementation, screen reader strategy |
| **Responsive Design** | Mobile-first technician layout, responsive dispatch board breakpoints, thumb zone mapping |
| **Information Architecture** | Card hierarchy, density controls, navigation structure, breadcrumb trails |
| **Interaction Design** | Keyboard shortcuts, drag-and-drop patterns, real-time updates, loading/empty/error states |
| **User Research Integration** | Persona-driven flows (Diana, Tony, Anita, Carlos), persona-specific layouts, pain-point addressed in each decision |
| **Design Operations** | Token mapping between Frappe and Tailwind, living documentation, implementation roadmaps |
| **Product Thinking** | Prioritization framework (P0-P3), Phase 1-4 roadmap, trade-off decisions documented |
