# User Flows — Field Service Management System

---

## Understanding This Document

Each flow below traces a user's journey from trigger to outcome. Flows are annotated with:
- **Screen/UI Element**: Where the user is
- **User Action**: What they do
- **System Response**: What the app does
- **Decision Point**: Branch based on state
- **Error State**: What happens when things go wrong
- **Success State**: What "done" looks like

---

## Flow 1: Dispatcher — Daily Operations

### Trigger: Dispatcher logs into the system.

| Step | Screen / UI Element | User Action | System Response | Decision Point | Error State | Success State |
|---|---|---|---|---|---|---|
| 1.1 | Login page (Frappe standard) | Enter credentials → Click Login | Validate credentials; redirect to dashboard | — | "Invalid credentials" toast; 3 failed attempts triggers CAPTCHA | Redirected to Dispatch Dashboard within 2s |
| 1.2 | Dispatch Dashboard | Landing on dashboard | Fetch today's WOs via GET `/api/method/field_service.api.get_open_work_orders`; render dispatch board | If API fails → show skeleton loader + retry button | Loading spinner >5s → show "Connection lost. Retry?" banner | Dashboard rendered with left panel (unassigned WOs), right panel (technician timeline) |
| 1.3 | Dashboard — Review Unassigned WOs | Scan list of unassigned work orders | Group WOs by priority (Emergency → High → Medium → Low); SLA badges on each card | — | — | Cards show: WO ID, customer, issue (truncated), priority badge, SLA countdown timer, age |
| 1.4 | Dashboard — Assign Technician | Drag WO card from left panel onto a technician's timeline row | Validate: tech is Available, within max_jobs_per_day, has matching skills | **Decision:** If tech is unavailable → show tooltip "Technician is on job until 14:30" | If tech has no matching skills → red border on drop zone with "Skill mismatch" | Card snaps into time slot; WO status → "Assigned"; system POST to `/api/method/field_service.api.assign_work_order` |
| 1.5 | Dashboard — Monitor in Real-time | Observe dashboard (idle, periodic attention) | Poll every 30s; update SLA timers, status changes from technicians | **Decision:** If SLA breaches → card turns red, countdown pulses, browser notification (if permitted) | Poll fails 3 consecutive times → show "Offline" badge | Technician status changes reflect within 30s; colors stay green/yellow/red |
| 1.6 | Dashboard — Reschedule Job | Drag assigned WO card to a new time slot on same or different technician | Validate no double-booking on target slot; if new tech → validate skill match | **Decision:** If target slot overlaps existing job → red highlight, "Time conflict" message | — | Card animates to new position; PUT to API updates scheduled time; old slot frees up |
| 1.7 | Dashboard — Generate Invoice | Click on a Completed WO → Click "Generate Invoice" | Check: is WO already billed? If not, create Sales Invoice via n8n webhook | **Decision:** If WO is not Completed → disable button with tooltip "Complete the work order first" | n8n webhook fails → "Invoice generation failed. Check n8n logs." | Invoice created; WO status → "Billed"; invoice link appears on WO card |
| 1.8 | Dashboard — End of Shift | Logout or close browser | Session persists; polling stops | — | — | Session terminated gracefully; no data loss |

### Error Scenarios (Dispatcher)

| Scenario | Visual State | Recovery |
|---|---|---|
| API unreachable (network down) | Full-page overlay: "Connection lost. Trying to reconnect..." with pulsing icon | Auto-retry every 10s for 2min; after 2min → "Reload page" button |
| Browser tab hidden for >5min | On return → stale data banner: "Data may be outdated. Refresh?" with manual refresh button | Refresh clears stale warning |
| Concurrent assignment (two dispatchers assign same WO) | Toast: "Work Order {WO-ID} was just assigned by another dispatcher. Reloading..." | Auto-refresh the relevant section |
| Technician goes offline mid-shift | Technician row dims, "Offline" badge appears; assigned jobs show "Unassigned" warning | Dispatcher can reassign via drag |

---

## Flow 2: Technician — Field Service Visit

### Trigger: Technician opens the mobile interface.

| Step | Screen / UI Element | User Action | System Response | Decision Point | Error State | Success State |
|---|---|---|---|---|---|---|
| 2.1 | Login (Mobile browser) | Enter credentials | Authenticate via Frappe API | — | "Invalid credentials" | Token stored in sessionStorage; redirect to Jobs List |
| 2.2 | Jobs List — Today's Jobs | View list of assigned WOs | GET `/api/method/field_service.api.get_assigned_jobs?technician_id={id}&date=today` | **Decision:** If no jobs → empty state with illustration: "No jobs scheduled today" plus "Check tomorrow's schedule" link | API fails → "Could not load jobs. Pull to retry." | List shows: WO ID, customer name, address (truncated), priority badge, SLA status, scheduled time window |
| 2.3 | Job Detail View | Tap on a WO card to open details | GET single WO with full detail; render | — | — | Full detail: customer info, site address, issue description, asset details (if linked), service history, parts pre-authorized (if any) |
| 2.4 | Start Job / Arrive On Site | Tap "Start Job" or "Arrived" button | PATCH `/api/method/field_service.api.update_job_status` with status="In Progress" + timestamp | **Decision:** If WO status is not "Assigned" → button disabled with "Contact dispatcher" note | Network error → "Failed to update status. Retry?" with retry button | Status updates; timer starts (visible in header); dispatcher dashboard reflects live |
| 2.5 | Log Parts Used | During job, tap "Log Parts" → Select items from inventory list + enter quantities | GET available field inventory items; POST `/api/method/field_service.api.log_parts_usage` | **Decision:** If requested qty > available stock → "Only X in stock. Continue with partial?" with confirm/cancel | API fails → draft saved locally; retry on next network | Parts added to WO parts_used child table; inventory auto-deducts |
| 2.6 | Add Notes & Photos | Tap "Add Note" → type text / tap camera icon → capture photo | Upload photo as attachment via Frappe file upload API | — | Upload fails → "Photo queued for upload" with pending indicator | Notes + photos attached to WO; visible to dispatcher |
| 2.7 | Complete Job | Tap "Complete Job" → Confirmation dialog: "Did you complete all tasks? Log all parts?" | PATCH with status="Completed", actual_duration auto-calculated from timer | **Decision:** If parts_used is empty → warning dialog: "No parts logged. Is this correct?" (Continue / Cancel) | — | WO status → "Completed"; timer stops; n8n auto-invoice workflow triggers; "Job Complete" celebration screen with confetti animation |
| 2.8 | View Tomorrow's Schedule | Toggle date picker → select tomorrow | GET assigned jobs for selected date | **Decision:** If dispatcher hasn't scheduled → "Your schedule hasn't been set yet. Check back later." | — | Schedule list for selected date |

### Error Scenarios (Technician)

| Scenario | Visual State | Recovery |
|---|---|---|
| No internet connection (field dead zone) | Persistent banner: "You're offline. Changes will sync when connected."; all operations queue locally | Auto-sync when connectivity restores (IndexedDB queue); conflict resolution via last-write-wins |
| Battery low (<15%) | Toast warning at top; disable camera to save power | Dismissible; camera re-enables on charge |
| GPS permission denied (if enabled) | "Enable location for accurate check-in?" on arrival step | Technicians can skip; dispatcher sees "Location not available" |
| Duplicate start (two devices) | "This job was already started on another device" with timestamp | Forces refresh; dispatcher notified |

---

## Flow 3: Admin — Back-Office Management

### Trigger: Admin logs into Frappe desktop.

| Step | Screen / UI Element | User Action | System Response | Decision Point | Error State | Success State |
|---|---|---|---|---|---|---|
| 3.1 | Frappe Login | Enter credentials with Admin role | Authenticate; role-based redirect | — | "No access" if wrong role | Redirect to Admin Dashboard (Frappe custom page or Desk) |
| 3.2 | Admin Dashboard (Frappe Workspace) | View summary | Cards: Active Technicians, Open WOs Today, Uninvoiced WOs, Low-Stock Items (count) | — | Data fetch fails → empty cards with "Refresh" | Summary visible; clickable cards navigate to detail |
| 3.3 | Manage Team → Technician List | Click "Technicians" in sidebar | GET all technicians; render table | **Decision:** If zero technicians → "No technicians. Add your first technician" CTA | — | Sortable table: Name, Status, Skills, Jobs Today, Rating, Actions |
| 3.4 | Create / Edit Technician | Click "Add Technician" or edit existing | Open form (Frappe DocType form or custom modal) | — | Form validation fails → inline field errors | Technician saved; status = Available by default; appear in dispatch board |
| 3.5 | View Reports → Work Order Report | Navigate to Reports section | Render Frappe Report Builder report or custom chart | **Decision:** If no data → "No work orders in selected period" empty state | Report query timeout → "Report generation taking longer than expected. Try narrowing the date range." | Tabular report + bar chart: WOs by status, by technician, aging analysis |
| 3.6 | Configure Settings → System Config | Navigate to Settings | Fetch current config from Frappe Singletons or System Settings | — | — | Settings form: SLA thresholds, default hourly rate, invoice terms, email templates |
| 3.7 | Manage Inventory → Field Inventory | Navigate to Inventory list | GET all Field Inventory Items; render table with stock levels | **Decision:** If any item stock < reorder_level → red highlight on that row + "Reorder" badge | — | Sortable/filterable table; click item to view stock ledger |
| 3.8 | Adjust Stock (In/Out) | Click "Stock Adjustment" on an item | Open modal: Transaction Type (In/Out), Quantity, Reason | — | Negative stock not permitted; validation error | Stock ledger updated; current_stock recalculated |

### Error Scenarios (Admin)

| Scenario | Visual State | Recovery |
|---|---|---|
| n8n workflow fails (invoice not created) | Dashboard card: "Failed Invoices (X)" with link to n8n execution log | "Retry" button triggers manual re-run |
| Concurrent edit on same record | "This record was modified by another user. Reload?" | Reload keeps local changes in clipboard |
| Deleting a technician with active assignments | "Cannot delete. Technician has X active work orders. Reassign first." | Navigate to open WOs for reassignment |
| Setting invalid SLA values (e.g., Emergency = 0) | Inline validation: "SLA must be at least 15 minutes" | Field reset to last valid value |

---

## Flow 4: Customer — Service Request & Tracking (v2 / Future)

### Trigger: Customer receives service or wants to check status.

| Step | Screen / UI Element | User Action | System Response | Decision Point | Error State | Success State |
|---|---|---|---|---|---|---|
| 4.1 | Customer Portal Login | Enter email → receive OTP | Send OTP email via n8n; validate OTP | **Decision:** If email not registered → "No account found. Contact your service provider." | OTP expired → "OTP expired. Request a new one." | Authenticated; redirect to My Dashboard |
| 4.2 | My Dashboard | View home | Cards: Open Service Requests (count), Upcoming Visits (next 7 days), Recent Invoices | — | API fails → skeleton cards with retry | Personalized greeting + summary |
| 4.3 | Request New Service | Click "Request Service" → Fill form (asset select, issue description, preferred date/time) | POST new Work Order (status=Open); auto-assign WO ID | **Decision:** If preferred date unavailable → "No slots available on {date}. Next available: {date}" with suggest-next | Form validation → inline errors | "Your request has been submitted. WO-2026-06-0042" with confirmation + estimated response time |
| 4.4 | Track Work Order Status | Click on a WO in "My Work Orders" list | GET single WO with status, assigned technician (name + photo), ETA | **Decision:** If status is "Assigned" → show tech name + photo + estimated arrival window; if "In Progress" → show live timer; if "Completed" → show "Review & Rate" CTA | — | Timeline visual: steps completed (green), current (blue), pending (gray) with timestamps |
| 4.5 | View Service History | Navigate to "Service History" | GET all completed WOs for customer; render list | **Decision:** If no history → "No service records yet" with illustration | — | Chronological list: date, asset, issue, resolution summary, cost |
| 4.6 | Download Invoice | On a completed/billed WO → Click "Download Invoice" | GET PDF from ERPNext (attached to Sales Invoice) | **Decision:** If invoice not yet generated → "Invoice is being generated. Check back shortly." | PDF download fails → "Unable to download. Try again." | PDF downloaded; browser native download |
| 4.7 | Rate Completed Service | On a completed WO → tap star rating (1-5) + optional comment | POST rating to Frappe | — | — | "Thank you for your feedback!"; rating visible to admin |

### Error Scenarios (Customer)

| Scenario | Visual State | Recovery |
|---|---|---|
| OTP not received | "Didn't receive the code?" → "Resend OTP" link (cooldown 60s) | Resend; max 3 attempts before lockout |
| No upcoming visits | Calendar view empty → "No upcoming visits scheduled." | "Request Service" CTA button |
| Invoice payment not reflected | "Invoice status: Unpaid" with payment instructions | Email support link |
| Asset not found during service request | "Your asset is not registered. Contact support to add it." | Skip & continue (creates WO without asset link) |

---

## Cross-Cutting: Navigation Map (All Roles)

```
┌─────────────────────────────────────────────────────────────┐
│                         LOGIN                                │
│  ┌───────┬──────────┬───────────┬──────────────┐            │
│  │       │          │           │              │            │
│  ▼       ▼          ▼           ▼              ▼            │
│ Admin  Dispatcher  Technician  Customer       │            │
│                                            (v2/future)     │
│  │       │          │           │              │            │
│  ▼       ▼          ▼           ▼              ▼            │
│ Admin   Dispatch   Mobile     Customer        │            │
│ Dashboard Board    Jobs List  Dashboard       │            │
│  │       │          │           │              │            │
│  ├Team   ├WO List   ├Job Detail ├WO Status     │            │
│  ├Reports├Timeline  ├Start/End ├Service Hist   │            │
│  ├Settings├Reschedule├Log Parts ├Invoices       │            │
│  └Invty  └Invoice  └Notes/Photo└Rate           │            │
│                                                   │            │
└─────────────────────────────────────────────────────────────┘
```

---

## Decision Point Summary (All Roles)

| Role | Key Decision Point | Options |
|---|---|---|
| Dispatcher | Assign WO → which technician? | Drag to specific tech; or click "Auto-Assign" for algorithm suggestion (v2) |
| Dispatcher | Reschedule → same tech or different? | Drag within same row (time change); drag to different row (tech change) |
| Technician | Parts available? | Log exact qty; log partial with note; skip (with warning) |
| Technician | Job complete? | Confirm complete with all parts logged; cancel to review |
| Admin | Delete technician? | Reassign active WOs first; or force archive |
| Customer | Asset registered? | Select from list; or contact support |

---

## Transitions (Screen-to-Screen)

### Dispatcher
```
Login ──► Dispatch Dashboard
            ├── Click WO ──► WO Detail Modal (slide from right)
            ├── Click Technician Name ──► Technician Mini-Profile (popover)
            ├── Click Invoice Link ──► Opens Invoice in new tab (ERPNext)
            └── Click Settings Gear ──► Settings Drawer (overlay on right)
```

### Technician (Mobile)
```
Login ──► Jobs List
            ├── Tap WO Card ──► Job Detail (push from right)
            │                   ├── Tap "Start" ──► In Progress (same view, timer appears)
            │                   ├── Tap "Log Parts" ──► Parts Modal (bottom sheet)
            │                   ├── Tap "Add Note" ──► Note Input (inline expand)
            │                   └── Tap "Complete" ──► Confirmation Dialog ──► Celebration Screen
            └── Date Toggle ──► Schedule for Different Day (same list, different date)
```

### Admin
```
Login ──► Admin Dashboard
            ├── Sidebar: Technicians ──► Technician List
            │                           ├── Click "Add" ──► Technician Form (new page)
            │                           └── Click Edit ──► Technician Form (edit mode)
            ├── Sidebar: Reports ──► Report Page (filterable)
            ├── Sidebar: Inventory ──► Inventory List
            │                         └── Click Item ──► Stock Adjustment Modal
            └── Sidebar: Settings ──► Settings Page (tabbed form)
```
