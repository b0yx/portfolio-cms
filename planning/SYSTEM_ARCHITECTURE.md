# System Architecture — Field Service Management System

---

## Table of Contents

1. [System Context Diagram](#1-system-context-diagram)
2. [Component Architecture](#2-component-architecture)
3. [Data Flow](#3-data-flow)
4. [API Design](#4-api-design)
5. [Security Architecture](#5-security-architecture)
6. [Deployment Architecture](#6-deployment-architecture)
7. [Technology Decisions](#7-technology-decisions)

---

## 1. System Context Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                        FIELD SERVICE MANAGEMENT SYSTEM                               │
│                                                                                      │
│  ┌─────────────────────────────────────────────────────────────────────────────┐     │
│  │                            SERVICE BOUNDARY                                    │     │
│  │                                                                                │     │
│  │  ┌───────────────────┐      ┌──────────────────┐      ┌──────────────────┐   │     │
│  │  │                   │      │                   │      │                  │   │     │
│  │  │   REACT DISPATCH  │◄────►│   FRAPPE/BENCH    │◄────►│  n8n WORKFLOW    │   │     │
│  │  │   DASHBOARD       │ REST │   (Backend + DB)   │ WH   │  AUTOMATION      │   │     │
│  │  │   (Vite + Tailwind│ API  │                   │ EOOK  │  ENGINE          │   │     │
│  │  │    + react-beau-  │      │  ┌─────────────┐  │      │                  │   │     │
│  │  │    tiful-dnd)     │      │  │ MariaDB 10.6│  │      │  ┌────────────┐   │   │     │
│  │  │                   │      │  └─────────────┘  │      │  │ SQLite     │   │   │     │
│  │  │  Port: 5173       │      │                   │      │  │ (internal) │   │   │     │
│  │  │                   │      │  ┌─────────────┐  │      │  └────────────┘   │   │     │
│  │  └───────────────────┘      │  │ Redis 6     │  │      │                  │   │     │
│  │                              │  │ (Cache +    │  │      │  Port: 5678     │   │     │
│  │  ┌───────────────────┐      │  │  SocketIO)  │  │      └──────────────────┘   │     │
│  │  │                   │      │  └─────────────┘  │                              │     │
│  │  │   TECHNICIAN      │◄────►│                   │                              │     │
│  │  │   MOBILE WEB      │ REST │  Port: 8000       │                              │     │
│  │  │   (PWA)           │ API  │                   │                              │     │
│  │  │                   │      └──────────────────┘                              │     │
│  │  └───────────────────┘                                                        │     │
│  │                                                                                │     │
│  │  ┌───────────────────┐                                                         │     │
│  │  │                   │                                                         │     │
│  │  │   ADMIN DESKTOP   │◄──── Frappe Desk (Workspace, Reports)                   │     │
│  │  │   (Frappe UI)     │                                                         │     │
│  │  │                   │                                                         │     │
│  │  └───────────────────┘                                                         │     │
│  └─────────────────────────────────────────────────────────────────────────────┘     │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐   │
│  │                          INFRASTRUCTURE LAYER                                  │   │
│  │                                                                                │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │   │
│  │  │              │  │              │  │              │  │                   │  │   │
│  │  │   NGINX      │  │   DOCKER     │  │   VOLUMES    │  │   HEALTH CHECKS   │  │   │
│  │  │   Reverse    │  │   Network    │  │   (persist)  │  │   + Restart       │  │   │
│  │  │   Proxy      │  │   bridge     │  │              │  │   Policies        │  │   │
│  │  │   Port: 80   │  │              │  │              │  │                   │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └───────────────────┘  │   │
│  └──────────────────────────────────────────────────────────────────────────────┘   │
│                                                                                      │
└─────────────────────────────────────────────────────────────────────────────────────┘

SYSTEM INTERACTIONS:
────────────────────

  React Dashboard ──REST──► Frappe:    GET /api/method/field_service.api.*
  Frappe ──REST──────────► React:     N/A (Frappe never pushes; React polls)

  Technician Mobile ──REST──► Frappe: GET assigned jobs, PATCH status, POST parts

  Admin Desktop ──Frappe Desk──► Frappe: Frappe UI directly (same origin)

  Frappe ──Webhook─────────► n8n:      POST to n8n webhook URL on Work Order update
  n8n ──REST──────────────► Frappe:    GET work order details, POST Sales Invoice
  n8n ──SMTP──────────────► Internet:  Email invoice PDF, low-stock alerts
  n8n ──Webhook/Slack─────► Internet:  Optional Slack notifications

  External Mobile App ──REST──► Frappe: Same endpoints as Technician Mobile Web

PROTOCOL SUMMARY:
─────────────────

  │ From → To              │ Protocol        │ Authentication           │
  │────────────────────────┼─────────────────┼─────────────────────────│
  │ React → Frappe         │ HTTPS / REST    │ Frappe API Key + Secret  │
  │ Tech Mobile → Frappe   │ HTTPS / REST    │ Frappe API Key + Secret  │
  │ Frappe → n8n           │ HTTPS / Webhook │ n8n Webhook Secret       │
  │ n8n → Frappe           │ HTTPS / REST    │ Frappe API Key + Secret  │
  │ n8n → Email            │ SMTP            │ SMTP credentials         │
  │ n8n → Slack            │ HTTPS / Webhook │ Slack Webhook URL        │
  │ Browser → n8n Editor   │ HTTPS / UI      │ n8n Basic Auth           │
```

---

## 2. Component Architecture

### 2.1 Frappe Backend Application (`field_service`)

```
field_service/
├── __init__.py                    # App metadata (name, version, icon)
├── hooks.py                       # Scheduler events, permissions, doc_events
├── api.py                         # Whitelisted REST endpoints
├── field_service/                 # Module-based DocTypes
│   └── doctype/
│       ├── work_order/            # Work Order DocType
│       │   ├── work_order.py      # DocType class (hooks: validate, on_update, on_submit)
│       │   └── work_order.json    # DocType definition (fields, permissions, indexes)
│       ├── technician/            # Technician DocType
│       │   ├── technician.py
│       │   └── technician.json
│       ├── customer_asset/        # Customer Asset DocType
│       │   ├── customer_asset.py
│       │   └── customer_asset.json
│       ├── field_inventory_item/  # Field Inventory Item DocType
│       │   ├── field_inventory_item.py
│       │   └── field_inventory_item.json
│       ├── stock_ledger_entry/    # Child DocType for inventory transactions
│       │   └── stock_ledger_entry.json
│       ├── parts_used/            # Child DocType for WO parts
│       │   └── parts_used.json
│       ├── status_log/            # Child DocType for WO status history
│       │   └── status_log.json
│       ├── technician_skill/      # Child DocType for technician skills
│       │   └── technician_skill.json
│       └── technician_certification/
│           └── technician_certification.json
├── reports/                       # Custom reports
│   └── work_order_analysis/       # Work Order Analysis report
│       ├── work_order_analysis.json
│       └── work_order_analysis.js
├── workspace/                     # Frappe workspaces
│   └── field_service_workspace/
│       └── field_service_workspace.json
├── migration/                     # Data migrations (if needed)
│   └── archive/
└── fixtures/                      # Default data (seed)
    └── ...json
```

**Key Architectural Decisions (Frappe):**

| Decision | Choice | Rationale |
|---|---|---|
| **DocType inheritance** | All custom DocTypes, no extending ERPNext models | Clean separation; ERPNext upgrades won't break FSM |
| **Status workflow** | Simple string field with `validate` hook | Avoids Frappe Workflow complexity for MVP; Workflow Action adds UX overhead |
| **Child tables** | Parts Used, Status Log, Skills, Certifications | Proper relational design; avoids JSON fields which are unqueryable |
| **REST layer** | `frappe.whitelisted()` methods in `api.py` | Standard Frappe pattern; automatic CSRF + auth handling |
| **Scheduler** | `hooks.py` scheduler_events for daily cron | Frappe built-in; no external dependency |
| **Permissions** | Role-based via DocType `permissions` block | Frappe-standard; integrates with ERPNext roles |
| **DocType hooks** | `validate()` and `on_update()` methods | Validate = before save (enforce rules), on_update = after save (trigger webhooks) |

### 2.2 React Dispatch Dashboard

```
field-service-dashboard/
├── index.html
├── vite.config.js                   # Vite config with proxy to Frappe
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── public/
│   └── favicon.ico
├── src/
│   ├── main.jsx                     # App entry point
│   ├── App.jsx                      # Root component + Router
│   ├── index.css                    # Tailwind + Frappe CSS variables
│   │
│   ├── api/                         # API layer
│   │   ├── client.js                # Axios instance with Frappe auth headers
│   │   ├── workOrders.js            # WO API functions
│   │   ├── technicians.js           # Technician API functions
│   │   └── dispatch.js             # Assignment API functions
│   │
│   ├── hooks/                       # Custom hooks
│   │   ├── usePolling.js            # Polling hook (30s interval)
│   │   ├── useWorkOrders.js         # WO state + polling
│   │   ├── useTechnicians.js        # Tech state + polling
│   │   ├── useSLA.js                # SLA timer calculation
│   │   └── useDragDrop.js           # Drag-and-drop state management
│   │
│   ├── context/                     # React context
│   │   └── DispatchContext.jsx      # Global dispatch state
│   │
│   ├── components/                  # Reusable components
│   │   ├── Layout/                  # Layout shell
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── Breadcrumbs.jsx
│   │   ├── WorkOrder/               # Work order components
│   │   │   ├── WorkOrderCard.jsx    # Draggable card
│   │   │   ├── WorkOrderList.jsx    # Left panel (unassigned)
│   │   │   ├── WorkOrderDetail.jsx  # Detail modal/slide-over
│   │   │   └── PriorityBadge.jsx    # SLA status badge
│   │   ├── Technician/              # Technician components
│   │   │   ├── TechnicianRow.jsx    # Timeline row per tech
│   │   │   ├── TechnicianMiniProfile.jsx
│   │   │   └── CapacityIndicator.jsx
│   │   ├── Dispatch/                # Dispatch board
│   │   │   ├── DispatchBoard.jsx    # Main board container
│   │   │   ├── TimelineColumn.jsx   # Time slots column
│   │   │   └── DroppableSlot.jsx   # Droppable time slot
│   │   ├── Common/                  # Shared UI components
│   │   │   ├── SkeletonLoader.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── Toast.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── KeyboardShortcutHint.jsx
│   │   └── SLA/                     # SLA components
│   │       ├── SLATimer.jsx
│   │       └── SLABadge.jsx
│   │
│   ├── pages/                       # Page components
│   │   ├── Dashboard.jsx            # Main dispatch page
│   │   ├── WorkOrderView.jsx        # Full WO detail page
│   │   └── NotFound.jsx
│   │
│   └── utils/                       # Utility functions
│       ├── formatters.js            # Date, currency, name formatters
│       ├── slaCalculator.js         # SLA breach calculation
│       ├── constants.js             # Status enums, priority levels
│       └── keyboardShortcuts.js     # Keyboard shortcut handler
```

**Component Tree:**

```
<App>
  <ErrorBoundary>
    <DispatchProvider>
      <Router>
        <Layout>
          <Header>
            <Breadcrumbs />
            <KeyboardShortcutHint />
          </Header>
          <div className="flex">
            <WorkOrderList>                        ← Left panel (320px)
              <WorkOrderCard /> (draggable)        ← One per unassigned WO
              <EmptyState />                       ← When no WOs
            </WorkOrderList>
            <DispatchBoard>                        ← Main area (flex: 1)
              <TechnicianRow>                      ← One per technician
                <CapacityIndicator />
                <TimelineColumn>
                  <DroppableSlot>                  ← Time slot (30min blocks)
                    <WorkOrderCard />             ← Assigned WO card
                    <SLATimer />
                  </DroppableSlot>
                </TimelineColumn>
              </TechnicianRow>
              <SkeletonLoader />                   ← While loading
            </DispatchBoard>
          </div>
          <WorkOrderDetail />                      ← Slide-over modal
          <Toast />                                ← Notification toasts
        </Layout>
      </Router>
    </DispatchProvider>
  </ErrorBoundary>
</App>
```

**State Management:**

```
Decision: React Context + useReducer (no Redux)
Rationale: Single-page app with limited state surface; Context is sufficient without extra dependencies.

State Shape:
{
  workOrders: {
    items: Map<string, WorkOrder>,    // All WOs keyed by ID
    loading: boolean,
    error: string | null,
    lastFetched: timestamp
  },
  technicians: {
    items: Map<string, Technician>,
    loading: boolean,
    error: string | null
  },
  dispatch: {
    assignments: Map<string, string>,  // workOrderId → technicianId
    dragState: {
      isDragging: boolean,
      source: { woId, slotId } | null,
      target: { techId, slotId } | null
    }
  },
  ui: {
    selectedWorkOrder: string | null,
    toastQueue: Toast[],
    isOffline: boolean
  }
}
```

**Polling vs WebSocket Decision:**

| Approach | Chosen | Rationale |
|---|---|---|
| **Polling** | ✅ MVP | Simpler to implement; no SocketIO complexity; 30s is acceptable for dispatch |
| **WebSocket** | v2 | Frappe native SocketIO already available; swap polling → WS without API changes |

### 2.3 n8n Automation Workflows

#### Workflow 1: Auto-Invoice (`auto_invoice.json`)

```
┌──────────┐    ┌──────────────┐    ┌──────────────┐    ┌─────────────────┐    ┌─────────────┐
│  Webhook  │───►│  GET Work    │───►│  Calculate   │───►│  GET Customer   │───►│  Create &   │
│  Trigger  │    │  Order +     │    │  Labor Cost  │    │  from ERPNext   │    │  Submit     │
│  (Frappe) │    │  Technician  │    │  (hours *    │    │  (for invoice   │    │  Sales      │
│           │    │  Details     │    │  hourly_rate)│    │  address/tax)   │    │  Invoice    │
└──────────┘    └──────────────┘    └──────────────┘    └─────────────────┘    └──────┬──────┘
                                                                                       │
                                                                                       ▼
                                                                              ┌─────────────────┐
                                                                              │  UPDATE Work    │
                                                                              │  Order with     │
                                                                              │  invoice_link   │
                                                                              └─────────────────┘
                                                                                       │
                                                                              ┌────────┴────────┐
                                                                              │                 │
                                                                        On Error      On Success
                                                                              │                 │
                                                                              ▼                 ▼
                                                                  ┌────────────────┐  ┌──────────────────┐
                                                                  │  Log Error to  │  │  Send Invoice    │
                                                                  │  Frappe        │  │  Email to        │
                                                                  │  (custom       │  │  Customer (v2)   │
                                                                  │  Error Log)    │  │                  │
                                                                  └────────────────┘  └──────────────────┘

Nodes:
1. Webhook:   POST from Frappe (doc_event: on_update, status → "Completed")
2. HTTP Req:  GET /api/method/field_service.api.get_work_order_detail?name={wo_id}
3. Function:  Calculate labor = actual_duration × technician.hourly_rate
              Calculate parts_total = SUM(parts_used.qty × parts_used.rate)
4. HTTP Req:  GET /api/resource/Customer/{customer_name}
5. HTTP Req:  POST /api/resource/Sales Invoice (with line items for Labor + Parts)
6. HTTP Req:  PATCH /api/resource/Work Order/{wo_id} (set invoice_link, status = "Billed")
7. Error:    PATCH /api/resource/Work Order/{wo_id} (set status = "Invoice Failed", add note)
```

#### Workflow 2: Low-Stock Alert (`low_stock_alert.json`)

```
┌────────────┐    ┌──────────────────────┐    ┌──────────────────┐    ┌───────────────┐
│  Schedule   │───►│  GET All Inventory   │───►│  Filter Items    │───►│  Send Email   │
│  Trigger    │    │  Items from Frappe   │    │  where           │    │  to Admin     │
│  (Daily     │    │                      │    │  current_stock   │    │  with list    │
│   8 AM)     │    │                      │    │  < reorder_level │    │               │
└────────────┘    └──────────────────────┘    └──────────────────┘    └───────┬───────┘
                                                                               │
                                                                        ┌──────┴──────┐
                                                                        │             │
                                                                  No Items      Has Items
                                                                        │             │
                                                                        ▼             ▼
                                                                  ┌──────────┐  ┌───────────┐
                                                                  │ No-op    │  │ Email +   │
                                                                  │ (End)    │  │ Slack     │
                                                                  └──────────┘  │ (optional)│
                                                                                └───────────┘

Nodes:
1. Schedule:  Cron: 0 8 * * * (daily at 8 AM)
2. HTTP Req:  GET /api/resource/Field Inventory Item?fields=["*"]
3. Function:  Filter items where current_stock < reorder_level
              Build HTML table: Item | Current Stock | Reorder Level | Suggested Order
4. Email:     To: admin@company.com
              Subject: "Low Stock Alert — {date}"
              Body: HTML table of low-stock items
5. Slack:     POST to Slack webhook with same info (optional)
```

---

## 3. Data Flow

### 3.1 End-to-End Work Order Lifecycle

```
DISPATCHER                    SYSTEM                        TECHNICIAN             n8n
──────────                    ──────                        ──────────             ───
    │                           │                              │                    │
    │  1. Create WO             │                              │                    │
    │─────────────────────────► │                              │                    │
    │  (Frappe UI or API)       │  Validate fields             │                    │
    │                           │  Auto-gen WO ID              │                    │
    │                           │  Status = "Open"             │                    │
    │                           │  Set SLA deadline            │                    │
    │◄───────────────────────── │  Return WO detail            │                    │
    │                           │                              │                    │
    │  2. Open Dashboard        │                              │                    │
    │─────────────────────────► │  React polls GET /open_work_orders every 30s       │
    │◄───────────────────────── │  Returns open WOs + techs    │                    │
    │                           │                              │                    │
    │  3. Drag WO → Technician  │                              │                    │
    │─────────────────────────► │  POST /assign_work_order     │                    │
    │                           │  Validate: tech available,   │                    │
    │                           │  skill match, capacity       │                    │
    │                           │  Status = "Assigned"         │                    │
    │                           │  Log status change           │                    │
    │◄───────────────────────── │  Return success              │                    │
    │                           │                              │                    │
    │                           │  (Next poll: dashboard shows │                    │
    │                           │   WO in tech's timeline)     │                    │
    │                           │                              │                    │
    │                           │              4. View Today's Jobs                 │
    │                           │◄───────────────────────────────────────────────── │
    │                           │  GET /assigned_jobs?tech=X  │                    │
    │                           │─────────────────────────────────────────────────► │
    │                           │                              │                    │
    │                           │              5. Start Job                        │
    │                           │◄───────────────────────────────────────────────── │
    │                           │  PATCH /update_job_status    │                    │
    │                           │  status = "In Progress"      │                    │
    │                           │  Set tech status = "On Job"  │                    │
    │                           │─────────────────────────────────────────────────► │
    │                           │                              │                    │
    │  (Dashboard updates       │                              │                    │
    │   within 30s: tech row    │                              │                    │
    │   shows "In Progress")    │                              │                    │
    │                           │                              │                    │
    │                           │              6. Log Parts                        │
    │                           │◄───────────────────────────────────────────────── │
    │                           │  POST /log_parts_usage       │                    │
    │                           │  Validate stock available    │                    │
    │                           │  Deduct from inventory       │                    │
    │                           │  Add to parts_used child     │                    │
    │                           │─────────────────────────────────────────────────► │
    │                           │                              │                    │
    │                           │              7. Complete Job                     │
    │                           │◄───────────────────────────────────────────────── │
    │                           │  PATCH /update_job_status    │                    │
    │                           │  status = "Completed"        │                    │
    │                           │  Calculate actual_duration   │                    │
    │                           │  Set tech status = "Available"                    │
    │                           │                              │                    │
    │                           │  Fire frappe webhook         │                    │
    │                           │───────────────────────────────────────────────────►│
    │                           │                              │  8. n8n Workflow   │
    │                           │                              │  Triggers           │
    │                           │                              │  ────────────      │
    │                           │                              │  GET WO + tech      │
    │                           │                              │  Calculate costs    │
    │                           │                              │  Create Sales       │
    │                           │                              │  Invoice            │
    │                           │                              │  Submit invoice     │
    │                           │                              │  Link invoice to WO │
    │                           │                              │                    │
    │                           │  9. Invoice Created          │                    │
    │                           │◄──────────────────────────────────────────────────│
    │                           │  (WO invoice_link updated)   │                    │
    │                           │                              │                    │
    │  (Dashboard shows         │                              │                    │
    │   "Billed" badge)         │                              │                    │
    │                           │                              │                    │
    │  10. Admin reviews        │                              │                    │
    │  invoice in ERPNext       │                              │                    │
```

### 3.2 SLA Lifecycle

```
WO Created (status = "Open")
    │
    │  SLA Timer Starts (based on priority)
    │
    ├── Priority: Emergency  → SLABreachAt = created + 1 hour
    ├── Priority: High       → SLABreachAt = created + 4 hours
    ├── Priority: Medium     → SLABreachAt = created + 24 hours
    └── Priority: Low        → SLABreachAt = created + 48 hours
    │
    ▼
React Dashboard:
  - Green:  > 25% time remaining (SLA on track)
  - Yellow: ≤ 25% time remaining (at risk)
  - Red:    SLA deadline passed (breached)
```

---

## 4. API Design

### 4.1 Base Configuration

| Property | Value |
|---|---|
| Base URL | `https://{host}/api/method/field_service.api.` |
| Format | JSON |
| Auth | `Authorization: token {api_key}:{api_secret}` or Frappe session cookie |
| Content-Type | `application/json` |
| Error Format | `{ "exc_type": "...", "exc_message": ["..."], "_server_messages": "..." }` |
| Success Format | `{ "message": { ... } }` or `{ "data": { ... } }` |

### 4.2 Endpoints

#### `GET get_assigned_jobs`

Technician fetches their assigned work orders for a given date.

**Request:**
```
GET /api/method/field_service.api.get_assigned_jobs
Params:
  - technician_id (string, required): Technician DocType name
  - date (string, optional, default=today): YYYY-MM-DD
```

**Response (200):**
```json
{
  "message": [
    {
      "name": "WO-2026-06-0042",
      "status": "Assigned",
      "customer_name": "Acme Corp",
      "site_address": "123 Main St, Springfield",
      "issue_description": "AC unit not cooling below 80°F",
      "priority": "High",
      "asset": {
        "name": "ASSET-0001",
        "make": "Carrier",
        "model": "Infinity 24"
      },
      "scheduled_time": "2026-06-20 09:00:00",
      "sla_deadline": "2026-06-20 13:00:00",
      "sla_breached": false,
      "estimated_duration": 2.0,
      "customer_contact": "John Smith",
      "customer_phone": "+1-555-0100"
    }
  ]
}
```

**Errors:**
- `400`: Missing `technician_id` parameter
- `404`: Technician not found

---

#### `PATCH update_job_status`

Technician updates the status of their assigned work order.

**Request:**
```
PATCH /api/method/field_service.api.update_job_status
Body (JSON):
{
  "work_order_id": "WO-2026-06-0042",
  "status": "In Progress",
  "notes": "Arrived on site. Inspecting unit.",
  "timestamp": "2026-06-20T09:15:00Z"
}
```

**Valid Status Transitions:**
```
Open ──► Assigned ──► In Progress ──► Completed
  │                                        │
  └── (Cannot skip Assigned)               └── (Triggers n8n invoice)
```

**Response (200):**
```json
{
  "message": {
    "name": "WO-2026-06-0042",
    "status": "In Progress",
    "status_updated_at": "2026-06-20T09:15:00Z",
    "actual_duration": null
  }
}
```

**Response (200 on Complete):**
```json
{
  "message": {
    "name": "WO-2026-06-0042",
    "status": "Completed",
    "status_updated_at": "2026-06-20T11:30:00Z",
    "actual_duration": 2.25,
    "invoice_triggered": true
  }
}
```

**Errors:**
- `400`: Invalid status transition (e.g., Open → Completed)
- `400`: Missing required fields
- `403`: Technician not assigned to this WO
- `404`: Work Order not found

---

#### `POST log_parts_usage`

Technician logs parts consumed during a service visit.

**Request:**
```
POST /api/method/field_service.api.log_parts_usage
Body (JSON):
{
  "work_order_id": "WO-2026-06-0042",
  "parts": [
    {
      "item_code": "FILTER-AIR-M8",
      "part_name": "Air Filter 8x8x1",
      "quantity": 2,
      "unit_price": 12.50
    },
    {
      "item_code": "CABLE-USB-6",
      "part_name": "USB Cable 6ft",
      "quantity": 1,
      "unit_price": 8.99
    }
  ]
}
```

**Response (200):**
```json
{
  "message": {
    "work_order_id": "WO-2026-06-0042",
    "parts_logged": 2,
    "total_cost": 33.99,
    "inventory_deductions": [
      {
        "item_code": "FILTER-AIR-M8",
        "deducted": 2,
        "remaining_stock": 18
      },
      {
        "item_code": "CABLE-USB-6",
        "deducted": 1,
        "remaining_stock": 44
      }
    ]
  }
}
```

**Errors:**
- `400`: Work Order not in "In Progress" status
- `400`: Requested quantity exceeds available stock (partial fulfillment with `remaining_stock` in error)
- `404`: Item code not found in inventory

---

#### `POST assign_work_order`

Dispatcher assigns a work order to a technician (called from React dashboard drag-and-drop).

**Request:**
```
POST /api/method/field_service.api.assign_work_order
Body (JSON):
{
  "work_order_id": "WO-2026-06-0042",
  "technician_id": "TECH-0003",
  "scheduled_time": "2026-06-20T09:00:00",
  "estimated_duration": 2.0
}
```

**Response (200):**
```json
{
  "message": {
    "work_order_id": "WO-2026-06-0042",
    "status": "Assigned",
    "assigned_technician": {
      "name": "TECH-0003",
      "full_name": "Maria Santos",
      "phone": "+1-555-0203"
    },
    "scheduled_time": "2026-06-20T09:00:00",
    "assignment_timestamp": "2026-06-20T08:30:00Z"
  }
}
```

**Errors:**
- `400`: Technician is not available (status ≠ "Available")
- `400`: Technician has reached max jobs per day
- `400`: Technician does not have required skills for this WO's work type
- `400`: Work Order is not in "Open" status
- `404`: Work Order or Technician not found

---

#### `GET get_open_work_orders`

Dispatcher fetches all open/assigned work orders for the dispatch board.

**Request:**
```
GET /api/method/field_service.api.get_open_work_orders
Params:
  - date (string, optional, default=today): YYYY-MM-DD
  - include_completed (bool, optional, default=false)
```

**Response (200):**
```json
{
  "message": {
    "work_orders": [
      {
        "name": "WO-2026-06-0042",
        "status": "Open",
        "priority": "Emergency",
        "customer_name": "Acme Corp",
        "issue_description": "Server room AC down — servers overheating",
        "created_at": "2026-06-20T08:15:00Z",
        "sla_deadline": "2026-06-20T09:15:00Z",
        "sla_status": "breached",
        "work_type": "Repair",
        "asset_make": "Carrier",
        "asset_model": "Infinity 24"
      }
    ],
    "technicians": [
      {
        "name": "TECH-0003",
        "full_name": "Maria Santos",
        "status": "Available",
        "skills": ["HVAC", "Electrical"],
        "max_jobs_per_day": 4,
        "jobs_today": 2,
        "zone": "North"
      }
    ]
  }
}
```

---

#### `GET get_technicians_available`

Dispatcher fetches currently available technicians (filtered by skill/zone).

**Request:**
```
GET /api/method/field_service.api.get_technicians_available
Params:
  - required_skill (string, optional): Filter by required skill
  - zone (string, optional): Filter by geographic zone
```

**Response (200):**
```json
{
  "message": [
    {
      "name": "TECH-0003",
      "full_name": "Maria Santos",
      "status": "Available",
      "phone": "+1-555-0203",
      "email": "maria@example.com",
      "skills": [
        { "skill_name": "HVAC", "proficiency": "Expert" },
        { "skill_name": "Electrical", "proficiency": "Intermediate" }
      ],
      "max_jobs_per_day": 4,
      "jobs_today": 2,
      "zone": "North",
      "first_time_fix_rate": 0.88,
      "rating": 4.7
    }
  ]
}
```

---

#### `GET get_work_order_detail`

Fetch full detail of a single work order (used by detail modal).

**Request:**
```
GET /api/method/field_service.api.get_work_order_detail
Params:
  - name (string, required): Work Order name
```

**Response (200):**
```json
{
  "message": {
    "name": "WO-2026-06-0042",
    "customer": "CUST-0001",
    "customer_name": "Acme Corp",
    "customer_contact": "John Smith",
    "customer_phone": "+1-555-0100",
    "site_address": "123 Main St, Springfield, IL 62701",
    "asset": {
      "name": "ASSET-0001",
      "asset_type": "HVAC",
      "make": "Carrier",
      "model": "Infinity 24",
      "serial_no": "CN-98765-4321",
      "warranty_expiry": "2027-03-15",
      "under_warranty": true
    },
    "issue_description": "AC unit not cooling below 80°F",
    "work_type": "Repair",
    "priority": "High",
    "status": "In Progress",
    "assigned_technician": {
      "name": "TECH-0003",
      "full_name": "Maria Santos",
      "phone": "+1-555-0203"
    },
    "scheduled_date": "2026-06-20",
    "scheduled_time": "09:00:00",
    "estimated_duration": 2.0,
    "actual_duration": null,
    "parts_used": [],
    "status_log": [
      { "status": "Open", "timestamp": "2026-06-20T08:15:00Z", "by_user": "Administrator" },
      { "status": "Assigned", "timestamp": "2026-06-20T08:30:00Z", "by_user": "Diana (Dispatcher)" },
      { "status": "In Progress", "timestamp": "2026-06-20T09:15:00Z", "by_user": "Maria Santos" }
    ],
    "invoice_link": null,
    "attachments": [],
    "created_at": "2026-06-20T08:15:00Z",
    "sla_deadline": "2026-06-20T13:00:00Z",
    "sla_status": "on_track"
  }
}
```

---

#### `POST create_work_order` (v2)

Dispatcher or customer creates a new work order.

**Request:**
```
POST /api/method/field_service.api.create_work_order
Body (JSON):
{
  "customer": "CUST-0001",
  "asset": "ASSET-0001",
  "issue_description": "AC unit not cooling below 80°F",
  "work_type": "Repair",
  "priority": "High",
  "scheduled_date": "2026-06-20",
  "contact_person": "John Smith",
  "contact_phone": "+1-555-0100",
  "site_address": "123 Main St, Springfield, IL 62701"
}
```

**Response (200):**
```json
{
  "message": {
    "name": "WO-2026-06-0042",
    "status": "Open",
    "sla_deadline": "2026-06-20T12:15:00Z",
    "created_at": "2026-06-20T08:15:00Z"
  }
}
```

---

### 4.3 Frappe Webhook (to n8n)

Frappe sends a POST to the n8n webhook URL whenever a Work Order is updated.

**Request (from Frappe to n8n):**
```
POST https://n8n:5678/webhook/field-service-wo-update
Headers:
  - X-Frappe-Webhook-Secret: {shared_secret}
Body (JSON):
{
  "doc_event": "on_update",
  "doc_type": "Work Order",
  "doc_name": "WO-2026-06-0042",
  "previous_status": "In Progress",
  "current_status": "Completed",
  "modified_by": "maria@example.com",
  "timestamp": "2026-06-20T11:30:00Z"
}
```

### 4.4 Frappe REST API (used by n8n)

n8n uses standard Frappe REST API to read/write data:

| Operation | Method | Endpoint | Purpose |
|---|---|---|---|
| Read WO | GET | `/api/resource/Work Order/{name}` | Get full WO detail |
| Read Tech | GET | `/api/resource/Technician/{name}` | Get technician rate |
| Read Customer | GET | `/api/resource/Customer/{name}` | Get customer for invoice |
| Create Invoice | POST | `/api/resource/Sales Invoice` | Create invoice in ERPNext |
| Submit Invoice | POST | `/api/resource/Sales Invoice/{name}/submit` | Submit invoice |
| Update WO | PUT | `/api/resource/Work Order/{name}` | Set invoice_link |
| Read Inventory | GET | `/api/resource/Field Inventory Item` | Get all stock levels |

---

## 5. Security Architecture

### 5.1 Authentication

```
┌──────────────────────────────────────────────────────────────────────┐
│                       AUTHENTICATION FLOW                             │
│                                                                       │
│  React Dashboard / Technician Mobile / n8n                           │
│         │                                                             │
│         ▼                                                             │
│  ┌─────────────────┐                                                  │
│  │  Frappe API Key │────► HTTP Header:                               │
│  │  + Secret Pair  │     Authorization: token {api_key}:{api_secret} │
│  └─────────────────┘                                                  │
│         │                                                             │
│         ▼                                                             │
│  ┌─────────────────────────────┐                                      │
│  │  Frappe Authentication      │                                      │
│  │  ─────────────────────      │                                      │
│  │  • API Key exists in        │                                      │
│  │    `__User_API_key` table   │                                      │
│  │  • Secret matches hash      │                                      │
│  │  • User is active           │                                      │
│  │  • Role is valid            │                                      │
│  └─────────────────────────────┘                                      │
│         │                                                             │
│    ┌────┴────┐                                                        │
│    │         │                                                        │
│    ▼         ▼                                                        │
│  Allow   401 Unauthorized                                              │
│           + retry-after header                                        │
└──────────────────────────────────────────────────────────────────────┘

Auth Methods by Component:

  │ Component            │ Auth Method              │ Implementation          │
  │──────────────────────┼──────────────────────────┼────────────────────────│
  │ React Dashboard      │ Frappe API Key + Secret  │ Axios interceptor      │
  │ Technician Mobile    │ Frappe API Key + Secret  │ Fetch with header      │
  │ n8n → Frappe         │ Frappe API Key + Secret  │ n8n HTTP Request node  │
  │ Frappe → n8n         │ Shared Secret (webhook)  │ Frappe Webhook config  │
  │ Admin Desktop        │ Frappe Session Cookie    │ Standard Frappe login  │
  │ React → Frappe (dev) │ Vite proxy bypasses CORS │ `vite.config.js` proxy │
```

**API Key Management:**
- Each external service (React dashboard, technician app, n8n) gets its own Frappe API Key + Secret
- API Keys are stored as Frappe User API Key records (`__User_API_key`)
- Keys are generated via Frappe UI: User → API Access → Generate Key
- Secrets are hashed (bcrypt) in the database; never stored in plaintext
- Key rotation: manual via Frappe UI (regenerate)

### 5.2 Authorization (Role-Based Access Control)

**Frappe Roles:**

| Role Name | Description | Inherits From |
|---|---|---|
| **FSM Manager** | Admin/Operations Manager | System Manager (ERPNext) |
| **FSM Dispatcher** | Dispatches work orders | — |
| **FSM Technician** | Field technician (mobile) | — |
| **FSM Customer** | Customer portal user | — |

**DocType Permissions Matrix:**

```
  DocType                  │ FSM Manager  │ FSM Dispatcher │ FSM Technician │ FSM Customer
  ─────────────────────────┼──────────────┼────────────────┼────────────────┼──────────────
  Work Order               │ CRUD         │   CRU          │   R*           │    R**
  Work Order (parts_used)  │ CRUD         │   CRU          │   CRU***       │    R
  Work Order (status_log)  │ CRUD         │   CRU          │   CRU***       │    R
  Technician               │ CRUD         │   R            │   R (self)     │    —
  Customer Asset           │ CRUD         │   CRU          │   R            │    R (self)
  Field Inventory Item     │ CRUD         │   R            │   R            │    —
  Stock Ledger Entry       │ CRUD         │   —            │   —            │    —
  Sales Invoice (ERPNext)  │ CRUD         │   R            │   —            │    R (self)

  *  Technician: Read only assigned Work Orders (via permission rule)
  ** Customer: Read only Work Orders where `customer` = their Customer link
  *** Technician: Create/Update only when WO status is "In Progress" or "Assigned"
```

**Permission Rule Examples (Frappe Server Script):**

```python
# Work Order: Technician can only see assigned WOs (in hooks.py permission_query_conditions)
def work_order_permission_query(user):
    if "FSM Technician" in frappe.get_roles(user):
        return """`tabWork Order`.`assigned_technician` = (SELECT `name` FROM `tabTechnician` WHERE `user` = {user})""".format(
            user=frappe.db.escape(user)
        )
    return ""

# Work Order: Customer can only see their WOs
def customer_work_order_permission(user):
    if "FSM Customer" in frappe.get_roles(user):
        return """`tabWork Order`.`customer` = (SELECT `customer_name` FROM `tabCustomer` WHERE `email` = {user})""".format(
            user=frappe.db.escape(user)
        )
    return ""
```

### 5.3 API Key Security (Service-to-Service)

```
  │ Service     │ API Key Used? │ Stored Where?              │ Rotation        │
  │─────────────┼───────────────┼────────────────────────────┼─────────────────│
  │ React App   │ Yes           │ .env (VITE_FRAPPE_API_KEY) │ Manual          │
  │ n8n         │ Yes           │ n8n Credentials (encrypted)│ Manual          │
  │ Frappe      │ No (webhook)  │ n8n Webhook URL in config  │ Via Frappe UI   │
```

### 5.4 CORS Configuration

Frappe `hooks.py` CORS settings:
```python
# Allow React dashboard origin
allow_cors = [
    "http://localhost:5173",           # Dev
    "https://dispatch.fieldservice.com" # Prod
]
```

### 5.5 Data Protection

| Concern | Measure |
|---|---|
| **In-transit encryption** | HTTPS via Nginx reverse proxy (Let's Encrypt in prod) |
| **Password storage** | Frappe uses bcrypt; no plaintext passwords |
| **CSRF protection** | Frappe built-in CSRF token for session-based auth; API keys are CSRF-immune |
| **XSS prevention** | Frappe auto-escapes output; React's JSX is XSS-safe by default |
| **Rate limiting** | Frappe built-in rate limiter: 60 req/min per IP for whitelisted methods |
| **Audit trail** | All status changes logged in `status_log` child table with user + timestamp |
| **Data isolation** | Customer portal users see only their own data via permission rules |

---

## 6. Deployment Architecture

### 6.1 Docker Compose Services

```
  ┌─────────────────────────────────────────────────────────────────────┐
  │                         DOCKER NETWORK                               │
  │                    ┌─────────────────────┐                           │
  │                    │   fsm-network       │                           │
  │                    │   (bridge)          │                           │
  │                    └─────────────────────┘                           │
  │                                                                       │
  │  ┌────────────┐   ┌────────────┐   ┌────────────┐  ┌──────────────┐ │
  │  │ mariadb    │   │ redis-cache│   │ redis-     │  │   n8n        │ │
  │  │ :3306      │   │ :6379      │   │ socketio   │  │   :5678      │ │
  │  └─────┬──────┘   │            │   │ :6379      │  └──────┬───────┘ │
  │        │          └────────────┘   └────────────┘         │          │
  │        │             │                 │                   │          │
  │        ▼             ▼                 ▼                   │          │
  │  ┌─────────────────────────────────────────────────┐       │          │
  │  │              frappe-web (bench)                 │       │          │
  │  │              :8000                              │◄──────┘          │
  │  │  ┌───────────┴───────────┐                      │                  │
  │  │  │ frappe-scheduler      │                      │                  │
  │  │  │ (cron: scheduler_     │                      │                  │
  │  │  │  events, daily jobs)  │                      │                  │
  │  │  └───────────────────────┘                      │                  │
  │  └──────────────────────────┬──────────────────────┘                  │
  │                             │                                         │
  │                             ▼                                         │
  │  ┌─────────────────────────────────────────────────┐                 │
  │  │              nginx (reverse proxy)               │                 │
  │  │              :80 → Frappe :8000                  │                 │
  │  │              /api/* → Frappe :8000               │                 │
  │  │              / → React frontend                  │                 │
  │  └──────────────────────────────────────────────────┘                 │
  │                             │                                         │
  │                             ▼                                         │
  │  ┌─────────────────────────────────────────────────┐                 │
  │  │           frontend (React - nginx)               │                 │
  │  │           :80 (internal)                         │                 │
  │  └──────────────────────────────────────────────────┘                 │
  │                                                                       │
  └─────────────────────────────────────────────────────────────────────┘
```

### 6.2 Service Specifications

| Service | Image | Default Port | Dependencies | Health Check | Restart Policy |
|---|---|---|---|---|---|
| `mariadb` | `mariadb:10.6` | 3306 | — | `mysqladmin ping -h localhost` (10s, 3 retries) | `unless-stopped` |
| `redis-cache` | `redis:6-alpine` | 6379 | — | `redis-cli ping` (10s, 3 retries) | `unless-stopped` |
| `redis-socketio` | `redis:6-alpine` | 6380 | — | `redis-cli -p 6380 ping` (10s, 3 retries) | `unless-stopped` |
| `frappe` | `frappe/bench:latest` | 8000 | mariadb, redis-cache, redis-socketio | `curl -f http://localhost:8000/api/method/ping` (30s, 5 retries) | `unless-stopped` |
| `n8n` | `n8nio/n8n:latest` | 5678 | mariadb (optional via SQLite) | `curl -f http://localhost:5678/healthz` (30s, 5 retries) | `unless-stopped` |
| `frontend` | `nginx:alpine` (multi-stage build) | 80 | frappe | `curl -f http://localhost:80` (30s, 3 retries) | `unless-stopped` |
| `nginx` | `nginx:alpine` | 80 (host) | frappe, frontend | `nginx -t` (30s, 3 retries) | `unless-stopped` |

### 6.3 Volumes

| Volume | Mount Path | Service | Purpose |
|---|---|---|---|
| `mariadb_data` | `/var/lib/mysql` | mariadb | Database persistence |
| `frappe_sites` | `/home/frappe/frappe-bench/sites` | frappe | Site data + uploaded files |
| `frappe_logs` | `/home/frappe/frappe-bench/logs` | frappe | Application logs |
| `redis_cache_data` | `/data` | redis-cache | Cache persistence |
| `redis_socketio_data` | `/data` | redis-socketio | SocketIO data |
| `n8n_data` | `/home/node/.n8n` | n8n | Workflow definitions + credentials |
| `frontend_build` | `/usr/share/nginx/html` | frontend | Built React app |

### 6.4 Environment Variables

| Variable | Service | Purpose | Example |
|---|---|---|---|
| `MYSQL_ROOT_PASSWORD` | mariadb | DB root password | `f5m_s3cur3!` |
| `MYSQL_DATABASE` | mariadb | Frappe site DB name | `field_service` |
| `FRAPPE_SITE_NAME` | frappe | Frappe site name | `fsm.local` |
| `FRAPPE_ADMIN_PASSWORD` | frappe | Admin password for demo | `admin` |
| `REDIS_CACHE` | frappe | Redis URL for cache | `redis://redis-cache:6379` |
| `REDIS_SOCKETIO` | frappe | Redis URL for socketio | `redis://redis-socketio:6380` |
| `N8N_WEBHOOK_URL` | n8n | Public URL for webhook | `https://fsm.local/webhook/` |
| `N8N_ENCRYPTION_KEY` | n8n | Credential encryption | auto-generated |
| `VITE_FRAPPE_API_URL` | frontend | Frappe API base URL | `/api` |
| `VITE_FRAPPE_API_KEY` | frontend | API key (build-time) | auto-generated |
| `VITE_FRAPPE_API_SECRET` | frontend | API secret (build-time) | auto-generated |

### 6.5 Network Configuration

```
Services communicate via Docker internal DNS:
  - frappe → mariadb:3306
  - frappe → redis-cache:6379
  - frappe → redis-socketio:6380
  - n8n → frappe:8000 (via nginx:80/api)
  - frappe → n8n:5678 (via nginx:80/webhook/)

Nginx routing rules:
  /api/*                    → Frappe backend (proxy_pass http://frappe:8000)
  /app/*, /desk/*           → Frappe backend (Frappe UI)
  /assets/*                 → Frappe backend (static files)
  /webhook/*                → n8n backend (proxy_pass http://n8n:5678)
  /                         → React frontend (proxy_pass http://frontend:80)
  /n8n/*                    → n8n editor (proxy_pass http://n8n:5678) [admin only]
```

### 6.6 init.sh Setup Sequence

```
1. Create Docker network (fsm-network)
2. Start mariadb + redis (dependencies first)
3. Wait for mariadb health check
4. Start frappe (bench)
5. Frappe initialization:
   a. Create new site (if not exists)
   b. Install field_service app
   c. Run bench migrate
   d. Create roles (FSM Manager, Dispatcher, Technician)
   e. Create demo users with role assignments
   f. Generate API keys for external services
   g. Import seed data (fixtures)
6. Configure Frappe webhook → n8n
7. Start n8n
8. Wait for n8n health check
9. Import n8n workflow definitions (via n8n REST API)
10. Activate n8n workflows
11. Build React frontend (or use pre-built image)
12. Start nginx
13. Final health check on all services
14. Print: "✓ Field Service Management System is ready at http://localhost:80"
```

---

## 7. Technology Decisions

### 7.1 Technology Stack Rationale

| Technology | Version | Why Chosen | Trade-offs Considered |
|---|---|---|---|
| **Frappe/ERPNext** | v15 (latest) | Customizable ERP with built-in ORM, REST API, permission system, UI. FSM needs accounting integration — ERPNext is the obvious choice. | vs Custom Django/DRF: Frappe saves months of boilerplate (auth, admin UI, DB migrations, REST framework). Trade-off: Must follow Frappe conventions. |
| **MariaDB** | 10.6 | Default Frappe database. Battle-tested with ERPNext. ACID compliant for financial transactions. | vs PostgreSQL: Frappe primarily targets MariaDB. PostgreSQL support exists but adds complexity. |
| **Redis** | 6 | Frappe uses Redis for cache + SocketIO. Zero additional operational burden. | vs Memcached: Redis is already required by Frappe. No reason to add another cache layer. |
| **React** | 18 (Vite) | Industry-standard for UI. Huge ecosystem. Portfolio value for recruiters. | vs Vue/Svelte: Vue has less recruiter demand. Svelte is newer. React is the safest choice for portfolio projects. |
| **Vite** | 5 | Fast build times (<1s HMR). Native TypeScript support. Better than CRA (deprecated) and Webpack. | vs Next.js: Dispatch board is a single-page dashboard, not an SEO-sensitive site. Vite is simpler. |
| **Tailwind CSS** | 3 | Rapid UI development with utility classes. Consistent design tokens. Pairs well with Frappe's CSS variables. | vs MUI/Chakra: Component libraries add weight and fight Frappe's design language. Tailwind gives full control. |
| **react-beautiful-dnd** | 13 | Battle-tested drag-and-drop library. Accessible (keyboard + screen reader support). | vs react-dnd: Lower-level API. rbd has better ergonomics for our card→slot use case. Note: rbd is in maintenance mode; will evaluate dnd-kit for future. |
| **n8n** | latest | Fair-code workflow automation. Native Frappe/ERPNext nodes. Self-hosted (data stays in-house). | vs Zapier/Make: Cloud-only, expensive at scale. vs Temporal: Overkill for webhook→API workflows. n8n is the sweet spot. |
| **Docker Compose** | 3 | Single-command deployment. All services defined in one file. Great for demo/portfolio. | vs Kubernetes: Overkill for a 6-service system. Compose is simpler, faster to set up, and sufficient. |
| **Nginx** | alpine | Lightweight reverse proxy. Handles routing to Frappe, React, n8n from a single port. | vs Caddy/Traefik: Nginx is universally understood. Auto-HTTPS (via Let's Encrypt) is a simple addition. |

### 7.2 Architecture Decisions

| Decision | Choice | Alternative | Rationale |
|---|---|---|---|
| **State management** | React Context + useReducer | Redux, Zustand, Jotai | Single-page dashboard with limited state. Context avoids dependency overhead. Will migrate to Zustand if state grows complex. |
| **API layer** | Axios with interceptor | Fetch, React Query | Axios interceptors handle Frappe auth token injection globally. React Query may be added in v2 for caching. |
| **Real-time updates** | Polling (30s) | WebSocket, SSE | MVP simplicity. Frappe's SocketIO is already available — swap later without API changes. Polling is acceptable for dispatch (30s is fine). |
| **n8n webhook** | Frappe built-in webhook | Frappe events framework | Standard Frappe feature. No custom code needed to fire webhooks. |
| **React build** | Multi-stage Docker build | Separate build step | Ensures reproducible builds. First stage: Node build. Second stage: nginx serve (smaller final image). |
| **n8n storage** | SQLite (default) | MariaDB, Postgres | SQLite is sufficient for single-node n8n. No need for another DB connection. Workflow definitions are small. |
| **Frappe version** | v15 (latest) | v14, v13 | v15 has improved permission system, API enhancements, and longer support window. |
| **API key auth** | Frappe API Key + Secret | JWT, OAuth2 | Frappe-native auth. No additional infrastructure. JWT could be added in v2 for mobile app. |

### 7.3 Scalability Considerations

```
  Current Architecture (MVP)        │   Future Scaling Path
  ─────────────────────────────     ─────────────────────
  Single frappe-web container        │   → Multiple frappe-web behind nginx
  Single n8n container               │   → n8n queue mode with workers
  SQLite for n8n                     │   → MariaDB/Postgres for n8n
  Polling from React                 │   → WebSocket via Frappe SocketIO
  Single MariaDB instance            │   → MariaDB Galera cluster (multi-master)
  All-in-one Docker Compose          │   → Docker Swarm / Kubernetes
  File-based uploads (local)         │   → S3-compatible storage (MinIO)
```

### 7.4 Security Decisions

| Concern | Decision | Rationale |
|---|---|---|
| **API auth** | Frappe API Key + Secret | Native support, no JWT library needed |
| **Webhook verification** | Shared secret header | Prevents unauthorized webhook calls |
| **CORS** | Whitelist origins in Frappe | Only React dashboard origin allowed |
| **Rate limiting** | Frappe built-in (60 req/min) | Prevents brute force on API endpoints |
| **Data isolation** | Frappe permission rules | Row-level security via `permission_query_conditions` |
| **Secrets management** | `.env` file + Docker secrets | No secrets in code; .env is gitignored |
| **HTTPS** | Nginx reverse proxy + certbot | Standard TLS termination at proxy |

### 7.5 Monitoring & Observability (v2)

| Aspect | Tool | Notes |
|---|---|---|
| **Frappe logs** | `bench logs` + file logging | Already built in |
| **n8n execution history** | n8n UI | Built-in execution log |
| **React error tracking** | Sentry | Free tier for open source |
| **Docker health checks** | `docker ps` + health status | Already configured |
| **Container monitoring** | `docker stats` + cAdvisor (v2) | Lightweight option |
| **Uptime monitoring** | Uptime Robot / Healthchecks.io | Free tier |
