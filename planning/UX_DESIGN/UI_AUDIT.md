# UI/UX Audit — Field Service Management System

---

## Audit Methodology

This audit evaluates the proposed FSM system UI against six dimensions. Each finding is rated:
- **🟢 Compliant**: Meets or exceeds standard
- **🟡 Needs Improvement**: Functional but suboptimal
- **🔴 Issue**: Fails standard, must be fixed

---

## 1. Modern Design Patterns

| Criterion | Rating | Finding | Recommendation |
|---|---|---|---|
| **Layout density** | 🟡 | Frappe default uses dense tables; React dashboard is sparse by comparison. Inconsistency jars users moving between Frappe views and the custom React board. | Unify spacing scale (4px grid). Dispatch board cards: 240px wide, 16px padding, 8px gap. Frappe list views: increase row height from 32px to 44px for touch targets. |
| **Visual hierarchy** | 🟡 | Priority/SLA colors exist but no typography scale is defined. 8 priority levels across both systems cause cognitive overload. | Define 3 visual weights: Primary (actions, nav), Secondary (data, content), Tertiary (metadata). Limit badge colors to 4 max (Emergency, SLA Breach, Available, On Job). |
| **Consistent interaction patterns** | 🔴 | Frappe uses double-click to edit; React dashboard uses drag-and-drop. No unified interaction model. | Document an interaction pattern library: single-click = select/view, drag = reassign, double-click = edit (Frappe consistency). Use the same tooltip pattern everywhere. |
| **Empty states** | 🔴 | No empty states defined for any screen. User sees blank tables/boards. | Every list/board needs: illustration + heading + description + primary CTA. Examples: "No work orders yet. Create your first work order to get started." |
| **Loading states** | 🟡 | Frappe shows a spinner; React dashboard has skeleton loading for the board. Not consistently applied. | Standardize: initial load = skeleton screens (match card shapes), refresh = subtle shimmer overlay, action loading = inline spinner on the button pressed. |
| **Error states** | 🔴 | No error boundaries defined. API failures shown as raw JSON alerts in Frappe. | Implement toast system (top-right, auto-dismiss 5s). Inline errors on forms. Full-page error with "Retry" for fatal API failures. Never show raw errors to users. |

### Loading State Specifications

| State | Component | Visual | Timing |
|---|---|---|---|
| Initial page load | Dispatch Board | 5 skeleton cards per technician row | Until API responds |
| Data refresh | Existing cards | Subtle shimmer overlay, existing data visible | 30s poll |
| Form submission | Submit button | Button becomes disabled + spinner icon | Until response |
| File upload | Upload area | Progress bar + filename + cancel button | Until complete |
| Report generation | Report area | Skeleton table + "Generating..." text | Until complete |

### Empty State Specifications

| Screen | Illustration | Heading | Description | CTA |
|---|---|---|---|---|
| Dispatch Board (no WOs) | Calendar with checkmark | "All caught up!" | "No open work orders. New requests will appear here." | — |
| Technician Jobs List | Toolbox with question mark | "No jobs assigned yet" | "Your schedule hasn't been set for this day." | "Check tomorrow" |
| Technician Jobs (end of day) | Clipboard with checkmark | "All jobs complete!" | "Great work today. You completed all assigned jobs." | "View Summary" |
| Inventory List | Empty shelf | "No parts in inventory" | "Add your first inventory item to start tracking stock." | "Add Item" |
| Customer Service History | Clock with no events | "No service records" | "Completed service visits will appear here." | "Request Service" |
| Admin Reports (no data) | Bar chart flatlined | "No data yet" | "Reports will populate as work orders are completed." | "View Work Orders" |
| Search (no results) | Magnifying glass with X | "No results found" | "Try adjusting your search terms or filters." | "Clear Filters" |

---

## 2. ERP System UX Conventions

| Criterion | Rating | Finding | Recommendation |
|---|---|---|---|
| **Frappe design language consistency** | 🟡 | React dashboard uses Tailwind (different design tokens than Frappe's Bootstrap). Visual disconnect. | Port Frappe's CSS custom properties (--text-color, --primary-color, --bg-color) into the React app via CSS variables on `:root`. Match font family (Inter). |
| **List-to-form pattern** | 🟡 | Frappe uses the standard list→form navigation. React dashboard uses modals. Mixed patterns confuse users. | Use Frappe's slide-in modal pattern for quick views (WO detail). Navigate to full-page Frappe forms for editing. |
| **Desktop-first layout** | 🟡 | Frappe is desktop-first; React dashboard is optimized for wide screens only. | Ensure React dispatch board works at 1280px minimum with graceful degradation to 1024px (scrollable timeline). |
| **Data table behavior** | 🟡 | Frappe lists have sort, filter, export. React WO list lacks these. | Add column sorting, status filter dropdown, and CSV export to the unassigned WO panel. |
| **Permission-aware UI** | 🟡 | Frappe handles permissions server-side; UI doesn't adapt client-side. Buttons that will 403 on click are confusing. | Disable/hide actions the user cannot take based on role. Show tooltip: "You don't have permission to assign work orders." |
| **Breadcrumb navigation** | 🔴 | No breadcrumbs in React dashboard. Users get lost in modal stacks. | Add breadcrumbs: "Dashboard / Work Order / WO-2026-06-0042". Use Frappe's breadcrumb style. |
| **Keyboard shortcuts / power user** | 🔴 | No keyboard shortcuts for high-frequency operations. Dispatchers are power users who need speed. | Add shortcuts: `N` = New WO, `F` = Focus search, `R` = Refresh, `Esc` = Close modal, `Ctrl+Enter` = Save form. Show cheat sheet on `?`. |

---

## 3. Mobile Responsiveness

| Criterion | Rating | Finding | Recommendation |
|---|---|---|---|
| **Frappe views on mobile** | 🟡 | Frappe's Bootstrap has responsive breakpoints, but DocType forms are cramped on <768px. | Add `frappe.ui.form.Mobile` adjustments: single-column layout, full-width inputs, larger touch targets (min 44px). |
| **React dispatch board on mobile** | 🔴 | Drag-and-drop timeline is unusable on small screens (requires hover + precision). | Provide a mobile-optimized dispatch view: stacked list of WOs with simple "Assign" dropdown per item. Detect viewport and switch layout at <768px. |
| **Technician mobile interface** | 🟡 | Technicians use mobile web (not native app). Need offline resilience. | Implement service worker for offline caching of today's jobs. Use IndexedDB for offline action queue. Sync on connectivity. |
| **Touch targets** | 🟡 | Buttons are currently 32-36px. Minimum recommended is 44x44pt (iOS HIG) / 48x48dp (Material). | Increase all interactive elements to min 44x44px. Increase card tap targets in technician view. |
| **Thumb zone navigation** | 🔴 | Primary actions are top-left (hard to reach on large phones). | Place primary actions (Start Job, Complete, Log Parts) in the bottom action bar (thumb zone). Navigation at bottom tab bar. |
| **Viewport meta / scaling** | 🟡 | Not explicitly configured. | Set `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">` in React app. |
| **Orientation handling** | 🟡 | No orientation-specific layouts. | Landscape: show split view (list left, detail right). Portrait: single column stack. |

---

## 4. Accessibility (WCAG 2.1 AA)

| Criterion | Rating | Finding | Recommendation |
|---|---|---|---|
| **Color contrast** | 🟡 | SLA colors (red, yellow, green) need verification against backgrounds. Frappe's green on white may be ~3:1 (fails AA 4.5:1). | Use: Green #2E7D32 (4.6:1), Yellow #F9A825 on dark bg (4.7:1), Red #D32F2F (4.5:1 on white, 6.7:1 on light gray). Test all color pairs. |
| **Color not sole meaning** | 🔴 | SLA status is communicated only via card color. Colorblind users (8% of males) cannot distinguish red/yellow/green. | Add text labels ("SLA Breached", "At Risk", "On Track") and icon indicators (⚠, ✓, ✗) alongside color. |
| **Keyboard navigation** | 🔴 | Drag-and-drop is mouse-only. | Provide keyboard alternative: Tab to select WO, Enter to pick up, Tab to target technician row, Enter to drop. Or: "Assign to" dropdown + "Schedule time" input as fallback. |
| **Focus indicators** | 🔴 | No visible focus rings on React components. | Add `:focus-visible` outline (3px solid var(--primary-color), offset 2px) on all interactive elements. Use `outline` not `box-shadow` for high contrast mode. |
| **Screen reader support** | 🔴 | No ARIA labels on custom components (drag-and-drop, timeline, status badges). | Add: `role="listbox"` on WO list, `aria-label="Assign work order {WO-ID} to {Technician}"` on drag, `aria-live="polite"` on status updates, `role="alert"` on SLA breaches. |
| **Touch target size (ADA)** | 🟡 | Minimum 24x24px currently. WCAG 2.2 requires 44x44px. | Increase all interactive elements to 44x44px minimum. Group dense actions (edit, view, delete) into a single overflow menu. |
| **Motion sensitivity** | 🟡 | Drag animations, confetti on completion may trigger vestibular disorders. | Add `prefers-reduced-motion` media query: disable drag animations (instant snap), disable confetti, reduce all transitions to 0ms. |
| **Form labels & errors** | 🟡 | Frappe forms have labels. Custom forms may rely on placeholders only (which disappear). | Every input must have a visible `<label>` (not placeholder). Associate via `for`/`id` or `aria-labelledby`. Errors must use `aria-describedby`. |

### WCAG 2.1 AA Compliance Checklist

| Requirement | Status | Notes |
|---|---|---|
| 1.1.1 Non-text Content | 🟡 | Icons need `aria-label` or `alt` text |
| 1.3.1 Info and Relationships | 🟡 | Semantic HTML for WO cards (`<article>`) |
| 1.4.1 Use of Color | 🔴 | Add text + icon to status indicators |
| 1.4.3 Contrast (Minimum) | 🟡 | Verify all foreground/background pairs |
| 1.4.4 Resize Text (200%) | 🟡 | Test dispatch board at 200% zoom |
| 1.4.12 Text Spacing | 🟡 | Ensure no truncation with increased spacing |
| 2.1.1 Keyboard | 🔴 | Drag-and-drop keyboard alternative needed |
| 2.4.3 Focus Order | 🔴 | Logical tab order in modals |
| 2.4.7 Focus Visible | 🔴 | Add focus rings |
| 2.5.3 Label in Name | 🟡 | Button labels must match accessible name |
| 3.3.1 Error Identification | 🟡 | Inline error messages |
| 4.1.2 Name, Role, Value | 🔴 | ARIA on custom components |

---

## 5. Interaction States (Loading, Empty, Error)

| State | Frappe | React Dashboard | Technician Mobile | Customer Portal |
|---|---|---|---|---|
| **Loading (initial)** | Frappe spinner (ok) | ✅ Skeleton cards | ⚠️ Simple spinner | Not built yet |
| **Loading (refresh)** | Implicit (no indicator) | ⚠️ Brief flash | ✅ Pull-to-refresh | — |
| **Empty** | ❌ Blank table | ❌ Blank board | ❌ Blank list | — |
| **Error (API)** | ❌ Raw JSON alert | ❌ Console error | ❌ Generic "Failed" | — |
| **Error (network)** | ⚠️ Frappe retry dialog | ❌ Silent failure | ⚠️ Banner (planned) | — |
| **Error (form validation)** | ✅ Inline errors | ❌ No validation UI | ⚠️ Basic alerts | — |
| **404 / Not found** | ❌ Frappe 500s | ❌ White screen | ❌ White screen | — |
| **Rate limited** | ❌ No handling | ❌ No handling | ❌ No handling | — |
| **Offline** | N/A (desktop only) | ❌ No handling | ⚠️ Banner (planned) | — |

### Interaction State Specifications

**Loading Skeleton Pattern (React Dashboard)**
```
┌─────────────────────┐
│ ┌───────┐ ┌───────┐ │
│ │███████│ │███████│ │  ← 3-5 skeleton cards per tech row
│ │███████│ │███████│ │     Width matches real card dimensions
│ │████   │ │████   │ │     Animate with shimmer (linear gradient sweep)
│ └───────┘ └───────┘ │
└─────────────────────┘
```

**Error Pattern (All Screens)**
```
┌─────────────────────────┐
│  ⚠️ Connection Lost     │
│  We can't reach the     │
│  server. Your data is   │
│  safe.                  │
│                         │
│  [Retry] [Contact Support]│
└─────────────────────────┘
```

**Offline Banner (Technician Mobile)**
```
┌─────────────────────────────────────┐
│ 📡 You're offline. Changes will    │
│    sync automatically when reconnected. │
└─────────────────────────────────────┘
```
- Fixed top, non-dismissible while offline
- Green banner when reconnected: "Synced X changes"
- Auto-dismisses after 3s on successful sync

---

## 6. Consistency with Frappe Design System

| Element | Frappe Standard | Current FSM Implementation | Delta |
|---|---|---|---|
| **Primary color** | #2490EF (blue) | Tailwind blue-600 (#2563EB) | Close but not identical. Use CSS var. |
| **Font** | Inter (system fallback) | Tailwind default (system) | Match Inter explicitly. |
| **Border radius** | 6px (forms), 4px (badges) | Tailwind rounded-lg (8px) | Standardize to Frappe's 6px. |
| **Button styles** | Fill primary, outline secondary | Same approach | ✅ Good |
| **Table style** | Striped rows, header bg #F4F5F6 | Not applicable (cards) | N/A |
| **Form layout** | Label above, full width | Modal forms in React | Use Frappe's label position. |
| **Modal pattern** | Centered, 600px max, overlay | Slide-in from right (React) | Use Frappe's centered modal for consistency. Keep slide-in for detail views only. |
| **Toast notifications** | Frappé style (top-center) | None yet | Implement Frappe-style toasts (position, timing, dismiss). |
| **Empty state illustration style** | Simple line art with primary color accent | None defined | Match Frappe's illustration style (flat, 2-color, rounded). |
| **Icon set** | Feather icons | Not yet chosen | Use Feather (Frappe's icon set). |
| **Spacing scale** | 4px base (--padding-sm 8px, --padding-md 16px) | Tailwind arbitrary values | Map Tailwind to Frappe spacing tokens. |

### Frappe Design Token Mapping for React App

```css
:root {
  /* Colors */
  --primary-color: #2490EF;
  --primary-light: #E8F4FD;
  --text-color: #1F272E;
  --text-muted: #687178;
  --bg-color: #F4F5F6;
  --card-bg: #FFFFFF;
  --border-color: #D1D5DB;
  --error-color: #E74C3C;
  --success-color: #2E7D32;
  --warning-color: #F9A825;

  /* Spacing (4px base) */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;

  /* Typography */
  --font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-size-sm: 12px;
  --font-size-base: 14px;
  --font-size-lg: 16px;
  --font-size-xl: 20px;

  /* Border radius */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
}
```

---

## Audit Summary

| Dimension | Score | Critical Issues | Quick Wins |
|---|---|---|---|
| Modern Design Patterns | 2/5 | Empty states, error boundaries, loading states | Add skeleton screens + empty state illustrations |
| ERP UX Conventions | 3/5 | Breadcrumbs, keyboard shortcuts | Add keyboard shortcuts + breadcrumb nav |
| Mobile Responsiveness | 2/5 | Dispatch board unusable on mobile | Add responsive breakpoint + bottom nav for tech |
| Accessibility (WCAG 2.1 AA) | 1/5 | Color-only indicators, no focus rings, no ARIA | Add text labels to status, focus outlines, reduced motion |
| Interaction States | 1/5 | Missing everywhere except Frappe forms | Implement pattern library for all states |
| Frappe Consistency | 3/5 | Design token mismatch, modal pattern | Port CSS variables, match border radius |

**Overall: 🟡 Needs significant UX investment before launch. Highest priority: accessibility + interaction states.**
