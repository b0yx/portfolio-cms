# Implementation Plan — Field Service Management System

---

## Table of Contents

1. [Phase Breakdown](#1-phase-breakdown)
2. [Complete Project File Tree](#2-complete-project-file-tree)
3. [Frappe App Structure](#3-frappe-app-structure)
4. [React App Structure](#4-react-app-structure)
5. [n8n Workflow Structure](#5-n8n-workflow-structure)
6. [Docker Setup](#6-docker-setup)
7. [Implementation Order](#7-implementation-order)
8. [File-by-File Implementation Sequence](#8-file-by-file-implementation-sequence)

---

## 1. Phase Breakdown

```
Phase 1: Foundation      ████████████████░░░░░░░░░░░░░░░░░  2 weeks
Phase 2: REST + Logic    ░░░░░░░░░░░░░░████████░░░░░░░░░░░  1.5 weeks
Phase 3: React Dashboard ░░░░░░░░░░░░░░░░░░████████████░░░  2 weeks
Phase 4: Automation      ░░░░░░░░░░░░░░░░░░░░░░░░██████░░  1 week
Phase 5: Deployment      ░░░░░░░░░░░░░░░░░░░░░░░░░░░░████  1.5 weeks
                        ──────────────────────────────────
Total: ~8 weeks
```

| Phase | Name | Duration | Deliverable |
|---|---|---|---|
| **1** | Frappe App Scaffolding + DocTypes | 2 weeks | All 4 parent DocTypes + 5 child tables created in Frappe, migrated, tested via Frappe UI |
| **2** | Business Logic + REST API | 1.5 weeks | Status workflows, validation hooks, inventory deduction, 4 REST endpoints, permissions |
| **3** | React Dispatch Dashboard | 2 weeks | Vite project, drag-and-drop board, SLA timers, polling, all UI states (loading/empty/error) |
| **4** | n8n Automations | 1 week | Auto-invoice workflow, low-stock alert workflow, tested end-to-end |
| **5** | Docker Compose + Integration | 1.5 weeks | docker-compose.yml, nginx config, init.sh, seed data, README, final integration test |

---

## 2. Complete Project File Tree

```
field-service-management/
│
├── README.md
├── LICENSE
├── .gitignore
├── .env.example
│
├── frappe_app/                           # Frappe custom app source
│   └── field_service/
│       ├── __init__.py                   # App metadata
│       ├── __version__.py                # Version
│       ├── hooks.py                      # Scheduler, permissions, doc_events, CORS
│       ├── api.py                        # Whitelisted REST endpoints
│       ├── patcher.txt                   # Patch version tracking
│       │
│       ├── field_service/
│       │   ├── __init__.py
│       │   │
│       │   └── doctype/
│       │       ├── __init__.py
│       │       │
│       │       ├── work_order/
│       │       │   ├── __init__.py
│       │       │   ├── work_order.py     # DocType class (validate, on_update, on_trash)
│       │       │   └── work_order.json   # DocType definition (fields, permissions, indexes)
│       │       │
│       │       ├── parts_used/
│       │       │   ├── __init__.py
│       │       │   └── parts_used.json   # Child table
│       │       │
│       │       ├── status_log/
│       │       │   ├── __init__.py
│       │       │   └── status_log.json   # Child table
│       │       │
│       │       ├── technician/
│       │       │   ├── __init__.py
│       │       │   ├── technician.py
│       │       │   └── technician.json
│       │       │
│       │       ├── technician_skill/
│       │       │   ├── __init__.py
│       │       │   └── technician_skill.json  # Child table
│       │       │
│       │       ├── technician_certification/
│       │       │   ├── __init__.py
│       │       │   └── technician_certification.json  # Child table
│       │       │
│       │       ├── customer_asset/
│       │       │   ├── __init__.py
│       │       │   ├── customer_asset.py
│       │       │   └── customer_asset.json
│       │       │
│       │       ├── field_inventory_item/
│       │       │   ├── __init__.py
│       │       │   ├── field_inventory_item.py
│       │       │   └── field_inventory_item.json
│       │       │
│       │       └── stock_ledger_entry/
│       │           ├── __init__.py
│       │           └── stock_ledger_entry.json  # Child table
│       │
│       ├── reports/
│       │   └── work_order_analysis/
│       │       ├── work_order_analysis.json
│       │       └── work_order_analysis.js
│       │
│       └── workspace/
│           └── field_service_workspace/
│               └── field_service_workspace.json
│
├── dashboard/                             # React dispatch dashboard
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   │
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       │
│       ├── api/
│       │   ├── client.js                 # Axios instance
│       │   ├── workOrders.js             # WO API
│       │   ├── technicians.js            # Technician API
│       │   └── dispatch.js               # Assignment API
│       │
│       ├── hooks/
│       │   ├── usePolling.js
│       │   ├── useWorkOrders.js
│       │   ├── useTechnicians.js
│       │   ├── useSLA.js
│       │   └── useDragDrop.js
│       │
│       ├── context/
│       │   └── DispatchContext.jsx
│       │
│       ├── components/
│       │   ├── Layout/
│       │   │   ├── Header.jsx
│       │   │   ├── Sidebar.jsx
│       │   │   └── Breadcrumbs.jsx
│       │   ├── WorkOrder/
│       │   │   ├── WorkOrderCard.jsx
│       │   │   ├── WorkOrderList.jsx
│       │   │   ├── WorkOrderDetail.jsx
│       │   │   └── PriorityBadge.jsx
│       │   ├── Technician/
│       │   │   ├── TechnicianRow.jsx
│       │   │   ├── TechnicianMiniProfile.jsx
│       │   │   └── CapacityIndicator.jsx
│       │   ├── Dispatch/
│       │   │   ├── DispatchBoard.jsx
│       │   │   ├── TimelineColumn.jsx
│       │   │   ├── DroppableSlot.jsx
│       │   │   └── AssignButton.jsx
│       │   ├── Common/
│       │   │   ├── SkeletonLoader.jsx
│       │   │   ├── EmptyState.jsx
│       │   │   ├── ErrorBoundary.jsx
│       │   │   ├── Toast.jsx
│       │   │   ├── Modal.jsx
│       │   │   └── KeyboardShortcutHint.jsx
│       │   └── SLA/
│       │       ├── SLATimer.jsx
│       │       └── SLABadge.jsx
│       │
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── WorkOrderView.jsx
│       │   └── NotFound.jsx
│       │
│       └── utils/
│           ├── formatters.js
│           ├── slaCalculator.js
│           ├── constants.js
│           └── keyboardShortcuts.js
│
├── n8n_workflows/                         # n8n workflow JSON exports
│   ├── auto_invoice.json
│   ├── low_stock_alert.json
│   └── import_workflows.sh                # Script to import workflows via n8n API
│
├── docker/
│   ├── Dockerfile.frappe                   # Frappe custom Docker image
│   ├── Dockerfile.frontend                 # React multi-stage build
│   ├── nginx.conf                          # Nginx reverse proxy config
│   ├── init.sh                             # First-run setup script
│   └── seed_data/                          # Frappe fixtures / CSV seed data
│       ├── customer.json
│       ├── technician.json
│       ├── customer_asset.json
│       ├── field_inventory_item.json
│       ├── work_order.json
│       └── demo_users.json
│
├── docker-compose.yml                      # Multi-service orchestration
│
└── scripts/                                # Development utilities
    ├── setup_dev.sh                         # Local dev environment setup
    ├── reset_demo.sh                        # Reset DB + re-seed
    └── test_endpoints.sh                    # curl-based API tests
```

---

## 3. Frappe App Structure

### 3.1 File Responsibilities

```
field_service/
│
├── __init__.py
│   └── Content:
│       app_name = "field_service"
│       app_title = "Field Service Management"
│       app_publisher = "Your Name"
│       app_description = "FSM System for Frappe/ERPNext"
│       app_email = "you@example.com"
│       app_license = "MIT"
│
├── __version__.py
│   └── Content: __version__ = "0.1.0"
│
├── hooks.py
│   └── Content:
│       # App metadata (name, version, icon)
│       # DocType class mapping (doctype_js, doctype_list)
│       # DocType hooks (validate, on_update, on_submit)
│       # Permission query conditions (technician row-level access)
│       # Scheduler events (daily cron jobs)
│       # Doc events → webhook triggers for n8n
│       # CORS origins configuration
│       # Fixtures list (seed data files)
│       # Boot session (add custom data to frappe.boot)
│
├── api.py
│   └── Content (whitelisted methods):
│       @frappe.whitelist()
│       def get_assigned_jobs(technician_id, date=None): ...
│
│       @frappe.whitelist()
│       def update_job_status(work_order_id, status, notes=None, timestamp=None): ...
│
│       @frappe.whitelist()
│       def log_parts_usage(work_order_id, parts): ...
│
│       @frappe.whitelist()
│       def assign_work_order(work_order_id, technician_id, scheduled_time, estimated_duration): ...
│
│       @frappe.whitelist()
│       def get_open_work_orders(date=None, include_completed=False): ...
│
│       @frappe.whitelist()
│       def get_technicians_available(required_skill=None, zone=None): ...
│
│       @frappe.whitelist()
│       def get_work_order_detail(name): ...
│
│       @frappe.whitelist()
│       def create_work_order(**kwargs): ...
│
│       Helper functions:
│       def _validate_status_transition(work_order, new_status): ...
│       def _auto_set_technician_status(technician_id, new_work_order_status): ...
│       def _deduct_inventory(work_order_id, parts): ...
│       def _calculate_sla_deadline(priority): ...
│       def _log_status_change(work_order_id, status, by_user, notes=None): ...
│
├── field_service/
│   └── doctype/
│       └── work_order/
│           ├── work_order.py -> DocType Class
│           │   class WorkOrder(Document):
│           │       def validate(self):
│           │           # 1. Auto-set naming series
│           │           # 2. Validate status transition
│           │           # 3. Validate required fields (issue_description >= 10 chars)
│           │           # 4. Calculate SLA deadline on creation
│           │           # 5. Validate scheduled_date is not in past
│           │           # 6. Validate technician availability (if assigning)
│           │           # 7. Validate skill match (if assigning)
│           │           # 8. Fetch customer_name from Customer
│           │
│           │       def on_update(self):
│           │           # 1. Log status change in status_log child table
│           │           # 2. Auto-update technician status (Available/On Job)
│           │           # 3. Fire webhook to n8n if status changed to "Completed"
│           │           # 4. Calculate actual_duration when status = "Completed"
│           │           # 5. Update Customer Asset last_service_date
│           │
│           │       def on_trash(self):
│           │           # Prevent deletion if status is not "Open"
│           │
│           └── work_order.json
│               # DocType definition (fields, permissions, indexes, quick_entry)
│
│       └── technician/
│           ├── technician.py -> DocType Class
│           │   class Technician(Document):
│           │       def validate(self):
│           │           # 1. Validate email format
│           │           # 2. Validate phone format
│           │           # 3. max_jobs_per_day between 1 and 15
│           │           # 4. hourly_rate >= 0
│           │
│           └── technician.json
│
│       └── customer_asset/
│           ├── customer_asset.py -> DocType Class
│           │   class CustomerAsset(Document):
│           │       def validate(self):
│           │           # 1. Serial number uniqueness per customer
│           │           # 2. Warranty expiry > installation date
│           │
│           └── customer_asset.json
│
│       └── field_inventory_item/
│           ├── field_inventory_item.py -> DocType Class
│           │   class FieldInventoryItem(Document):
│           │       def validate(self):
│           │           # 1. current_stock >= 0
│           │           # 2. reorder_level >= 0
│           │
│           └── field_inventory_item.json
```

### 3.2 hooks.py Key Sections

```python
# ---- DocType Class Mapping ----
doc_type_class_map = {
    "Work Order": "field_service.field_service.doctype.work_order.work_order.WorkOrder",
    "Technician": "field_service.field_service.doctype.technician.technician.Technician",
    "Customer Asset": "field_service.field_service.doctype.customer_asset.customer_asset.CustomerAsset",
    "Field Inventory Item": "field_service.field_service.doctype.field_inventory_item.field_inventory_item.FieldInventoryItem"
}

# ---- Permission Query Conditions ----
permission_query_conditions = {
    "Work Order": "field_service.permissions.work_order_permission_query",
    "Customer Asset": "field_service.permissions.customer_asset_permission_query"
}

# ---- Scheduler Events (Cron) ----
scheduler_events = {
    "daily": [
        "field_service.tasks.check_sla_breaches",
        "field_service.tasks.send_daily_digest"
    ],
    "daily_long": [],
    "cron": {
        "0 8 * * *": [  # Every day at 8 AM
            "field_service.tasks.trigger_low_stock_check"
        ]
    }
}

# ---- Doc Events ----
doc_events = {
    "Work Order": {
        "on_update": "field_service.events.work_order.on_update"
    }
}

# ---- Webhook Config (to n8n) ----
webhooks = {
    "Work Order": {
        "on_update": {
            "webhook_url": "https://n8n:5678/webhook/field-service-wo-update",
            "condition": "doc.status == 'Completed' or doc.status == 'Billed'",
            "secret": os.environ.get("N8N_WEBHOOK_SECRET", "")
        }
    }
}

# ---- CORS (for React Dashboard) ----
allow_cors = [
    "http://localhost:5173"
]

# ---- Fixtures (Seed Data) ----
fixtures = [
    {"dt": "Work Order", "filters": []},
    {"dt": "Technician", "filters": []},
    {"dt": "Customer Asset", "filters": []},
    {"dt": "Field Inventory Item", "filters": []}
]
```

### 3.3 api.py Key Patterns

```python
import frappe
from frappe import _
import json
from datetime import datetime, date

# ---- Auth Pattern ----
# All methods use @frappe.whitelist() which:
#   - Allows access from REST API with valid API key
#   - Automatically validates CSRF for session-based auth
#   - Returns JSON response

# ---- Error Pattern ----
# frappe.throw() -> returns HTTP 400/417 with error message
# frappe.log_error() -> logs to Frappe Error Log for debugging

# ---- Response Pattern ----
# All success responses: return { "message": { ... } }
# Frappe whitelisted methods auto-serialize to JSON

# ---- Input Validation Pattern ----
# Validate required params at top of method:
#   frappe.required_params(params, ["work_order_id", "status"])

# ---- DB Query Pattern ----
# frappe.get_all("DocType", filters={}, fields=["name", ...])
# frappe.get_doc("DocType", name)
# frappe.db.get_value("DocType", name, "field")
# frappe.db.set_value("DocType", name, "field", value)
# frappe.new_doc("DocType") / doc.insert() / doc.save()
```

---

## 4. React App Structure

### 4.1 Dependency Choices

| Package | Version | Purpose |
|---|---|---|
| `react` | ^18 | UI library |
| `react-dom` | ^18 | DOM rendering |
| `react-router-dom` | ^6 | Client-side routing |
| `react-beautiful-dnd` | ^13 | Drag-and-drop |
| `axios` | ^1 | HTTP client |
| `tailwindcss` | ^3 | Utility CSS |
| `@tailwindcss/forms` | ^0.5 | Form reset styles |
| `dayjs` | ^1 | Date formatting + SLA calculations |
| `lucide-react` | latest | Icons (Feather-compatible) |
| `clsx` | ^2 | Conditional classnames |
| `eslint` | ^8 | Linting |
| `prettier` | ^3 | Formatting |

### 4.2 vite.config.js

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})
```

### 4.3 API Client Pattern

```javascript
// src/api/client.js
import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_FRAPPE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// Request interceptor: inject Frappe API credentials
client.interceptors.request.use(config => {
  const apiKey = import.meta.env.VITE_FRAPPE_API_KEY
  const apiSecret = import.meta.env.VITE_FRAPPE_API_SECRET
  if (apiKey && apiSecret) {
    config.headers['Authorization'] = `token ${apiKey}:${apiSecret}`
  }
  return config
})

// Response interceptor: unwrap Frappe response, handle errors
client.interceptors.response.use(
  response => response.data.message,
  error => {
    const message = error.response?.data?._server_messages
      ? JSON.parse(error.response.data._server_messages[0]).message
      : 'Connection error. Please try again.'
    return Promise.reject(new Error(message))
  }
)

export default client
```

### 4.4 State Management Pattern

```javascript
// src/context/DispatchContext.jsx
import { createContext, useContext, useReducer, useCallback } from 'react'

const DispatchContext = createContext()

const initialState = {
  workOrders: { items: {}, loading: true, error: null, lastFetched: null },
  technicians: { items: {}, loading: true, error: null },
  dispatch: {
    assignments: {},
    dragState: { isDragging: false, source: null, target: null }
  },
  ui: {
    selectedWorkOrder: null,
    toastQueue: [],
    isOffline: false
  }
}

function dispatchReducer(state, action) {
  switch (action.type) {
    case 'SET_WORK_ORDERS':
      return { ...state, workOrders: { items: keyById(action.payload), loading: false, error: null, lastFetched: Date.now() } }
    case 'SET_TECHNICIANS':
      return { ...state, technicians: { items: keyById(action.payload), loading: false, error: null } }
    case 'UPDATE_WORK_ORDER':
      return { ...state, workOrders: { ...state.workOrders, items: { ...state.workOrders.items, [action.payload.name]: action.payload } } }
    case 'SET_LOADING':
      return { ...state, workOrders: { ...state.workOrders, loading: true } }
    case 'SET_ERROR':
      return { ...state, workOrders: { ...state.workOrders, loading: false, error: action.payload } }
    case 'SET_DRAG_STATE':
      return { ...state, dispatch: { ...state.dispatch, dragState: action.payload } }
    case 'ADD_TOAST':
      return { ...state, ui: { ...state.ui, toastQueue: [...state.ui.toastQueue, action.payload] } }
    case 'REMOVE_TOAST':
      return { ...state, ui: { ...state.ui, toastQueue: state.ui.toastQueue.filter(t => t.id !== action.payload) } }
    default:
      return state
  }
}

export function DispatchProvider({ children }) {
  const [state, dispatch] = useReducer(dispatchReducer, initialState)
  return (
    <DispatchContext.Provider value={{ state, dispatch }}>
      {children}
    </DispatchContext.Provider>
  )
}

export function useDispatch() {
  const context = useContext(DispatchContext)
  if (!context) throw new Error('useDispatch must be used within DispatchProvider')
  return context
}
```

### 4.5 Polling Hook Pattern

```javascript
// src/hooks/usePolling.js
import { useEffect, useRef } from 'react'

export function usePolling(callback, interval = 30000, enabled = true) {
  const savedCallback = useRef(callback)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (!enabled) return

    savedCallback.current() // Immediate first fetch

    const id = setInterval(() => savedCallback.current(), interval)
    return () => clearInterval(id)
  }, [interval, enabled])
}
```

### 4.6 Component Interaction Flow

```
1. App mounts → DispatchProvider wraps app
2. Dashboard renders → useWorkOrders + useTechnicians fire
3. usePolling calls getOpenWorkOrders() every 30s
4. API response → dispatch({ type: 'SET_WORK_ORDERS', payload: data })
5. WorkOrderList renders unassigned WOs from state.workOrders
6. DispatchBoard renders TechnicianRow + DroppableSlot from state.technicians
7. User drags WorkOrderCard → useDragDrop tracks source/target
8. On drop → dispatch({ type: 'SET_DRAG_STATE', payload: { isDragging: false, ... } })
9. → POST to assignWorkOrder() API
10. → On success: dispatch({ type: 'UPDATE_WORK_ORDER', payload: updatedWO })
11. → On error: dispatch({ type: 'ADD_TOAST', payload: { id, type: 'error', message } })
12. Next poll syncs any missed updates
```

---

## 5. n8n Workflow Structure

### 5.1 Auto-Invoice Workflow JSON Structure

```json
{
  "name": "Auto-Invoice on Work Order Completion",
  "nodes": [
    {
      "name": "Frappe Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1,
      "position": [250, 300],
      "webhookId": "field-service-wo-update",
      "options": {
        "httpMethod": "POST",
        "responseMode": "lastNode",
        "responseData": "allEntries"
      }
    },
    {
      "name": "Check Status = Completed",
      "type": "n8n-nodes-base.if",
      "typeVersion": 1,
      "position": [450, 300],
      "parameters": {
        "conditions": {
          "string": [
            { "value1": "={{$json.body.current_status}}", "operation": "equal", "value2": "Completed" }
          ]
        }
      }
    },
    {
      "name": "Get Work Order Details",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4,
      "position": [650, 200],
      "parameters": {
        "method": "GET",
        "url": "={{ $credentials.frappe_url }}/api/resource/Work Order/{{ $json.body.doc_name }}",
        "authentication": "genericCredentialType",
        "sendBody": false
      }
    },
    {
      "name": "Calculate Costs",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [850, 200],
      "parameters": {
        "functionCode": "const wo = $input.first().json.data;\nconst parts_used = wo.parts_used || [];\nconst labor_cost = (wo.actual_duration || 0) * (wo.hourly_rate || 50);\nconst parts_cost = parts_used.reduce((sum, p) => sum + (p.quantity * p.unit_price), 0);\nconst total = labor_cost + parts_cost;\nreturn {\n  work_order: wo,\n  labor_cost,\n  parts_cost,\n  parts_items: parts_used.map(p => ({\n    item_code: p.item_code,\n    qty: p.quantity,\n    rate: p.unit_price\n  })),\n  total\n};"
      }
    },
    {
      "name": "Get Customer Details",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4,
      "position": [850, 400],
      "parameters": {
        "method": "GET",
        "url": "={{ $credentials.frappe_url }}/api/resource/Customer/{{ $json.work_order.customer }}",
        "authentication": "genericCredentialType",
        "sendBody": false
      }
    },
    {
      "name": "Create Sales Invoice",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4,
      "position": [1050, 300],
      "parameters": {
        "method": "POST",
        "url": "={{ $credentials.frappe_url }}/api/resource/Sales Invoice",
        "authentication": "genericCredentialType",
        "sendBody": true,
        "bodyParameters": {
          "customer": "={{ $json.work_order.customer }}",
          "posting_date": "={{ new Date().toISOString().split('T')[0] }}",
          "due_date": "={{ new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0] }}",
          "items": "={{ $json.parts_items.concat([{ item_code: 'LABOR', qty: $json.work_order.actual_duration, rate: $json.labor_cost / $json.work_order.actual_duration }]) }}",
          "custom_work_order": "={{ $json.work_order.name }}"
        }
      }
    },
    {
      "name": "Submit Invoice",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4,
      "position": [1250, 300],
      "parameters": {
        "method": "POST",
        "url": "={{ $credentials.frappe_url }}/api/resource/Sales Invoice/{{ $json.data.name }}/submit",
        "authentication": "genericCredentialType",
        "sendBody": false
      }
    },
    {
      "name": "Update Work Order with Invoice Link",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4,
      "position": [1450, 300],
      "parameters": {
        "method": "PUT",
        "url": "={{ $credentials.frappe_url }}/api/resource/Work Order/{{ $json.work_order.name }}",
        "authentication": "genericCredentialType",
        "sendBody": true,
        "bodyParameters": {
          "invoice_link": "={{ $json.data.name }}",
          "status": "Billed"
        }
      }
    }
  ],
  "connections": {
    "Frappe Webhook": { "main": [[ { "node": "Check Status = Completed", "type": "main" } ]] },
    "Check Status = Completed": {
      "main": [
        [ { "node": "Get Work Order Details", "type": "main" } ],
        []  // False branch: no-op
      ]
    },
    "Get Work Order Details": { "main": [[ { "node": "Calculate Costs", "type": "main" } ]] },
    "Calculate Costs": {
      "main": [
        [ { "node": "Create Sales Invoice", "type": "main" } ],
        []  // Second output (not used)
      ]
    },
    "Create Sales Invoice": { "main": [[ { "node": "Submit Invoice", "type": "main" } ]] },
    "Submit Invoice": { "main": [[ { "node": "Update Work Order with Invoice Link", "type": "main" } ]] }
  },
  "settings": {
    "executionOrder": "v1"
  }
}
```

### 5.2 Low-Stock Alert Workflow JSON Structure

```json
{
  "name": "Low Stock Alert",
  "nodes": [
    {
      "name": "Daily Schedule",
      "type": "n8n-nodes-base.scheduleTrigger",
      "typeVersion": 1,
      "position": [250, 300],
      "parameters": {
        "rule": {
          "interval": [{ "field": "cronExpression", "expression": "0 8 * * *" }]
        }
      }
    },
    {
      "name": "Fetch Inventory",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4,
      "position": [450, 300],
      "parameters": {
        "method": "GET",
        "url": "={{ $credentials.frappe_url }}/api/resource/Field Inventory Item?fields=[\"name\",\"part_name\",\"current_stock\",\"reorder_level\",\"unit_of_measure\"]&limit=1000",
        "authentication": "genericCredentialType"
      }
    },
    {
      "name": "Filter Low Stock",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [650, 300],
      "parameters": {
        "functionCode": "const items = $input.all()[0].json.data;\nconst lowStock = items.filter(item => item.current_stock < item.reorder_level);\nif (lowStock.length === 0) {\n  return [{ json: { empty: true, message: 'No low stock items' } }];\n}\nconst htmlTable = `<table border=\"1\" cellpadding=\"8\">\n  <tr><th>Item</th><th>Current Stock</th><th>Reorder Level</th><th>Suggested Order</th></tr>\n  ${lowStock.map(i => `<tr><td>${i.part_name}</td><td>${i.current_stock}</td><td>${i.reorder_level}</td><td>${Math.max(i.reorder_level * 2 - i.current_stock, 0)}</td></tr>`).join('')}\n</table>`;\nreturn [{ json: { lowStock, htmlTable, hasItems: true } }];"
      }
    },
    {
      "name": "Send Email",
      "type": "n8n-nodes-base.emailSend",
      "typeVersion": 1,
      "position": [850, 300],
      "parameters": {
        "fromEmail": "={{ $credentials.smtp_user }}",
        "toEmail": "admin@fieldservice.com",
        "subject": "=Low Stock Alert — {{ new Date().toLocaleDateString() }}",
        "htmlBody": "={{ $json.hasItems ? '<h2>Low Stock Items</h2>' + $json.htmlTable : 'All inventory items are adequately stocked.' }}"
      }
    },
    {
      "name": "Send Slack (Optional)",
      "type": "n8n-nodes-base.slack",
      "typeVersion": 1,
      "position": [850, 500],
      "parameters": {
        "channel": "#inventory-alerts",
        "text": "={{ $json.hasItems ? `Low stock alert: ${$json.lowStock.length} items need reordering.` : '✅ All stocked.' }}"
      }
    }
  ]
}
```

---

## 6. Docker Setup

### 6.1 docker-compose.yml Structure

```yaml
version: '3.8'

services:
  mariadb:
    image: mariadb:10.6
    restart: unless-stopped
    volumes:
      - mariadb_data:/var/lib/mysql
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - fsm-network

  redis-cache:
    image: redis:6-alpine
    restart: unless-stopped
    volumes:
      - redis_cache_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5
    networks:
      - fsm-network

  redis-socketio:
    image: redis:6-alpine
    restart: unless-stopped
    command: redis-server --port 6380
    volumes:
      - redis_socketio_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "-p", "6380", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5
    networks:
      - fsm-network

  frappe:
    build:
      context: .
      dockerfile: docker/Dockerfile.frappe
    restart: unless-stopped
    depends_on:
      mariadb:
        condition: service_healthy
      redis-cache:
        condition: service_healthy
      redis-socketio:
        condition: service_healthy
    volumes:
      - frappe_sites:/home/frappe/frappe-bench/sites
      - frappe_logs:/home/frappe/frappe-bench/logs
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      FRAPPE_SITE_NAME: ${FRAPPE_SITE_NAME}
      FRAPPE_ADMIN_PASSWORD: ${FRAPPE_ADMIN_PASSWORD}
      REDIS_CACHE: redis://redis-cache:6379
      REDIS_SOCKETIO: redis://redis-socketio:6380
      N8N_WEBHOOK_URL: http://n8n:5678/webhook/field-service-wo-update
      N8N_WEBHOOK_SECRET: ${N8N_WEBHOOK_SECRET}
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/api/method/ping"]
      interval: 30s
      timeout: 10s
      retries: 10
      start_period: 60s
    networks:
      - fsm-network

  n8n:
    image: n8nio/n8n:latest
    restart: unless-stopped
    volumes:
      - n8n_data:/home/node/.n8n
    environment:
      N8N_PORT: 5678
      N8N_PROTOCOL: http
      N8N_HOST: localhost
      N8N_WEBHOOK_URL: http://localhost/webhook/
      N8N_ENCRYPTION_KEY: ${N8N_ENCRYPTION_KEY}
      N8N_METRICS: false
      WEBHOOK_URL: http://localhost/webhook/
    healthcheck:
      test: ["CMD", "wget", "--spider", "http://localhost:5678/healthz"]
      interval: 30s
      timeout: 10s
      retries: 5
      start_period: 30s
    networks:
      - fsm-network

  frontend:
    build:
      context: .
      dockerfile: docker/Dockerfile.frontend
      args:
        VITE_FRAPPE_API_URL: /api
        VITE_FRAPPE_API_KEY: ${VITE_FRAPPE_API_KEY}
        VITE_FRAPPE_API_SECRET: ${VITE_FRAPPE_API_SECRET}
    restart: unless-stopped
    depends_on:
      frappe:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:80"]
      interval: 30s
      timeout: 5s
      retries: 3
    networks:
      - fsm-network

  nginx:
    image: nginx:alpine
    restart: unless-stopped
    ports:
      - "80:80"
    volumes:
      - ./docker/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      frappe:
        condition: service_healthy
      frontend:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "nginx", "-t"]
      interval: 30s
      timeout: 5s
      retries: 3
    networks:
      - fsm-network

volumes:
  mariadb_data:
  frappe_sites:
  frappe_logs:
  redis_cache_data:
  redis_socketio_data:
  n8n_data:

networks:
  fsm-network:
    driver: bridge
```

### 6.2 nginx.conf

```nginx
upstream frappe {
    server frappe:8000;
}

upstream n8n {
    server n8n:5678;
}

upstream frontend {
    server frontend:80;
}

server {
    listen 80;
    server_name localhost;
    client_max_body_size 50M;

    # Frappe backend API + Desk
    location /api/ {
        proxy_pass http://frappe;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
    }

    location /app/ {
        proxy_pass http://frappe;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /desk/ {
        proxy_pass http://frappe;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /assets/ {
        proxy_pass http://frappe;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # n8n webhook receiver
    location /webhook/ {
        proxy_pass http://n8n;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }

    # n8n editor (admin access only)
    location /n8n/ {
        proxy_pass http://n8n/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-N8N-Editor true;
    }

    # React frontend (dispatch dashboard)
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### 6.3 Dockerfile.frappe

```dockerfile
FROM frappe/bench:latest

USER root

# Install any system dependencies needed
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy custom app
COPY frappe_app/field_service /home/frappe/field_service

RUN chown -R frappe:frappe /home/frappe/field_service

USER frappe

# App will be installed by init.sh
```

### 6.4 Dockerfile.frontend (Multi-stage)

```dockerfile
# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app
COPY dashboard/package.json dashboard/package-lock.json ./
RUN npm ci

COPY dashboard/ .
ARG VITE_FRAPPE_API_URL
ARG VITE_FRAPPE_API_KEY
ARG VITE_FRAPPE_API_SECRET
ENV VITE_FRAPPE_API_URL=$VITE_FRAPPE_API_URL
ENV VITE_FRAPPE_API_KEY=$VITE_FRAPPE_API_KEY
ENV VITE_FRAPPE_API_SECRET=$VITE_FRAPPE_API_SECRET

RUN npm run build

# Stage 2: Serve
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY docker/nginx.frontend.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 6.5 init.sh Structure

```bash
#!/bin/bash
# Field Service Management System — Initialization Script
# Runs on first `docker compose up` to set up the environment

set -e

echo "=== Field Service Management System Setup ==="

# Wait for MariaDB
echo "Waiting for MariaDB..."
until mysqladmin ping -h mariadb -u root -p"$MYSQL_ROOT_PASSWORD" --silent; do
  sleep 2
done

# Wait for Frappe
echo "Waiting for Frappe..."
until curl -sf http://frappe:8000/api/method/ping; do
  sleep 5
done

FRAPPE_BENCH="/home/frappe/frappe-bench"
SITE_NAME="${FRAPPE_SITE_NAME:-fsm.local}"

# Create site if not exists
if ! bench --site "$SITE_NAME" exists; then
  echo "Creating Frappe site: $SITE_NAME"
  bench new-site "$SITE_NAME" \
    --mariadb-root-password "$MYSQL_ROOT_PASSWORD" \
    --admin-password "${FRAPPE_ADMIN_PASSWORD:-admin}"
fi

# Install field_service app
echo "Installing field_service app..."
bench --site "$SITE_NAME" install-app field_service

# Run migrations
echo "Running migrations..."
bench --site "$SITE_NAME" migrate

# Create roles
echo "Creating FSM roles..."
bench --site "$SITE_NAME" execute field_service.setup.create_roles

# Create demo users
echo "Creating demo users..."
bench --site "$SITE_NAME" execute field_service.setup.create_demo_users

# Import seed data
echo "Importing seed data..."
bench --site "$SITE_NAME" import-fixtures

# Generate API keys for external services
echo "Generating API keys..."
bench --site "$SITE_NAME" execute field_service.setup.generate_api_keys

# Configure Frappe webhook → n8n
echo "Configuring webhook..."
bench --site "$SITE_NAME" set-config n8n_webhook_url "http://n8n:5678/webhook/field-service-wo-update"
bench --site "$SITE_NAME" set-config n8n_webhook_secret "$N8N_WEBHOOK_SECRET"

# Wait for n8n
echo "Waiting for n8n..."
until curl -sf http://n8n:5678/healthz; do
  sleep 3
done

# Import n8n workflows
echo "Importing n8n workflow definitions..."
for workflow in /home/frappe/n8n_workflows/*.json; do
  curl -X POST http://n8n:5678/rest/workflows \
    -H "Content-Type: application/json" \
    -d @"$workflow"
done

# Activate workflows
echo "Activating n8n workflows..."
# (n8n API call to activate each workflow)

# Build React frontend (handled by Dockerfile)
echo "Frontend build handled by Docker multi-stage build."

echo ""
echo "=== Setup Complete ==="
echo "Frappe Login:  http://localhost/desk"
echo "n8n Editor:    http://localhost/n8n"
echo "Dashboard:     http://localhost/"
echo ""
echo "Demo Credentials:"
echo "  Admin:     admin@fieldservice.com / ${FRAPPE_ADMIN_PASSWORD:-admin}"
echo "  Dispatcher: diana@fieldservice.com / demo123"
echo "  Technician: maria@fieldservice.com / demo123"
```

---

## 7. Implementation Order

### 7.1 Week-by-Week Implementation Sequence

```
Week 1: Frappe App Scaffolding
──────────────────────────────
  Day 1-2:  Scaffold app → bench new-app field_service
            Create __init__.py, __version__.py, hooks.py (basic)
  Day 3-4:  Create 9 JSON files (4 parent + 5 child DocTypes):
            - work_order.json, parts_used.json, status_log.json
            - technician.json, technician_skill.json, technician_certification.json
            - customer_asset.json
            - field_inventory_item.json, stock_ledger_entry.json
  Day 5:    Run bench migrate, verify all DocTypes in Frappe UI
            Create DocType relationships (Link fields)

Week 2: Validation + Business Logic
────────────────────────────────────
  Day 6-7:  Work Order class: validate() method
            - Status transition validation
            - SLA deadline calculation
            - Technician availability check
            - Skill match validation
  Day 8-9:  Work Order class: on_update() method
            - Auto-log status changes in status_log
            - Auto-update technician status
            - Auto-calculate actual_duration on completion
            - Fire webhook to n8n on status → Completed
            - Update Customer Asset last_service_date
  Day 10:   Other DocType classes (Technician, CustomerAsset, Inventory)
            - Validation logic for each
            - Technician status auto-management

Week 3: REST API + Permissions
───────────────────────────────
  Day 11-12: api.py — Read endpoints
             - get_assigned_jobs()
             - get_open_work_orders()
             - get_technicians_available()
             - get_work_order_detail()
  Day 13-14: api.py — Write endpoints
             - assign_work_order()
             - update_job_status()
             - log_parts_usage() + inventory deduction
             - create_work_order()
  Day 15:    Permissions
             - Create FSM roles (Manager, Dispatcher, Technician, Customer)
             - Set DocType permissions per role
             - Implement permission_query_conditions for row-level access
             - Test with different user roles

Week 4: React Dashboard Setup + Components
───────────────────────────────────────────
  Day 16-17: Scaffold Vite + React + Tailwind
             - vite.config.js with proxy
             - Tailwind config + CSS variables (Frappe design tokens)
             - Axios client with Frappe auth interceptor
             - Layout, Header, ErrorBoundary, EmptyState components
  Day 18-19: WorkOrder components
             - WorkOrderCard (draggable, SLA badge, priority colors)
             - WorkOrderList (left panel, grouped by priority)
             - WorkOrderDetail (slide-over modal)
             - PriorityBadge, SLABadge, SLATimer
  Day 20:    Technician components
             - TechnicianRow (timeline row)
             - CapacityIndicator (jobs today / max)
             - TechnicianMiniProfile (popover)

Week 5: React Dashboard Core Features
───────────────────────────────────────
  Day 21-22: Dispatch Board
             - DispatchBoard (main container + DragDropContext)
             - TimelineColumn (time slots for the day)
             - DroppableSlot (droppable area for each time slot)
             - Keyboard alternative for DnD
  Day 23-24: Hooks + State Management
             - usePolling (30s interval)
             - useWorkOrders + useTechnicians (API + state)
             - useDragDrop (DnD state tracking)
             - useSLA (timer calculations)
             - DispatchContext + useReducer
  Day 25:    Dashboard page integration
             - Wire up all components
             - Auto-refresh on poll
             - Loading/empty/error states
             - Keyboard shortcuts

Week 6: n8n Automations
────────────────────────
  Day 26-27: Auto-Invoice workflow
             - Create in n8n editor
             - Test: complete WO via API → verify Sales Invoice created
             - Handle errors (log to WO)
  Day 28:    Low-Stock Alert workflow
             - Create in n8n editor
             - Test: set stock below reorder → verify email sent
             - Export both workflows as JSON
  Day 29:    Integration testing
             - End-to-end: WO → assign → complete → invoice
             - Edge cases: parts stock insufficient, status rollback

Week 7: Docker Compose + Deployment
────────────────────────────────────
  Day 30-31: Docker files
             - docker-compose.yml (all services)
             - Dockerfile.frappe (copy app, install deps)
             - Dockerfile.frontend (multi-stage build)
             - nginx.conf (reverse proxy routing)
  Day 32-33: init.sh
             - Site creation, app install, migrate
             - Role creation, demo users, seed data
             - API key generation, webhook config
             - n8n workflow import
  Day 34:    .env.example, .gitignore, README.md

Week 8: Polish + Testing
─────────────────────────
  Day 35:    Wire up Frappe webhook → n8n properly
             - Test webhook fires on status = "Completed"
             - Test n8n receives and processes
  Day 36:    Test scripts (test_endpoints.sh)
             - curl-based tests for all API endpoints
             - Integration test for complete flow
  Day 37-38: README with:
             - Architecture diagram (text-based)
             - Setup guide (docker compose up)
             - Demo walkthrough (step-by-step)
             - Screenshots placeholder
             - Tech stack badges
  Day 39-40: Buffer for unforeseen issues + final testing
```

### 7.2 File Creation Order

```
EXACT ORDER TO CREATE AND IMPLEMENT FILES:

Phase 1: Frappe Foundation (Weeks 1-2)
──────────────────────────────────────
  1.  frappe_app/field_service/__init__.py
  2.  frappe_app/field_service/__version__.py
  3.  frappe_app/field_service/hooks.py
  4.  frappe_app/field_service/field_service/__init__.py
  5.  frappe_app/field_service/field_service/doctype/
  6.  frappe_app/field_service/field_service/doctype/__init__.py
  7.  frappe_app/field_service/field_service/doctype/work_order/work_order.json
  8.  frappe_app/field_service/field_service/doctype/parts_used/parts_used.json
  9.  frappe_app/field_service/field_service/doctype/status_log/status_log.json
  10. frappe_app/field_service/field_service/doctype/technician/technician.json
  11. frappe_app/field_service/field_service/doctype/technician_skill/technician_skill.json
  12. frappe_app/field_service/field_service/doctype/technician_certification/technician_certification.json
  13. frappe_app/field_service/field_service/doctype/customer_asset/customer_asset.json
  14. frappe_app/field_service/field_service/doctype/field_inventory_item/field_inventory_item.json
  15. frappe_app/field_service/field_service/doctype/stock_ledger_entry/stock_ledger_entry.json
  16. frappe_app/field_service/field_service/doctype/work_order/work_order.py
  17. frappe_app/field_service/field_service/doctype/technician/technician.py
  18. frappe_app/field_service/field_service/doctype/customer_asset/customer_asset.py
  19. frappe_app/field_service/field_service/doctype/field_inventory_item/field_inventory_item.py

Phase 2: REST API + Permissions (Week 3)
─────────────────────────────────────────
  20. frappe_app/field_service/api.py
  21. frappe_app/field_service/permissions.py (permission query functions)
  22. frappe_app/field_service/events.py (doc_event handlers)
  23. frappe_app/field_service/setup.py (role creation, demo users, API keys)

Phase 3: React Dashboard (Weeks 4-5)
─────────────────────────────────────
  24. dashboard/package.json
  25. dashboard/index.html
  26. dashboard/vite.config.js
  27. dashboard/tailwind.config.js
  28. dashboard/postcss.config.js
  29. dashboard/.env.example
  30. dashboard/src/main.jsx
  31. dashboard/src/index.css
  32. dashboard/src/api/client.js
  33. dashboard/src/api/workOrders.js
  34. dashboard/src/api/technicians.js
  35. dashboard/src/api/dispatch.js
  36. dashboard/src/utils/constants.js
  37. dashboard/src/utils/formatters.js
  38. dashboard/src/utils/slaCalculator.js
  39. dashboard/src/utils/keyboardShortcuts.js
  40. dashboard/src/context/DispatchContext.jsx
  41. dashboard/src/hooks/usePolling.js
  42. dashboard/src/hooks/useWorkOrders.js
  43. dashboard/src/hooks/useTechnicians.js
  44. dashboard/src/hooks/useSLA.js
  45. dashboard/src/hooks/useDragDrop.js
  46. dashboard/src/components/Common/ErrorBoundary.jsx
  47. dashboard/src/components/Common/SkeletonLoader.jsx
  48. dashboard/src/components/Common/EmptyState.jsx
  49. dashboard/src/components/Common/Toast.jsx
  50. dashboard/src/components/Common/Modal.jsx
  51. dashboard/src/components/Common/KeyboardShortcutHint.jsx
  52. dashboard/src/components/Layout/Header.jsx
  53. dashboard/src/components/Layout/Breadcrumbs.jsx
  54. dashboard/src/components/SLA/SLABadge.jsx
  55. dashboard/src/components/SLA/SLATimer.jsx
  56. dashboard/src/components/WorkOrder/PriorityBadge.jsx
  57. dashboard/src/components/WorkOrder/WorkOrderCard.jsx
  58. dashboard/src/components/WorkOrder/WorkOrderList.jsx
  59. dashboard/src/components/WorkOrder/WorkOrderDetail.jsx
  60. dashboard/src/components/Technician/TechnicianRow.jsx
  61. dashboard/src/components/Technician/TechnicianMiniProfile.jsx
  62. dashboard/src/components/Technician/CapacityIndicator.jsx
  63. dashboard/src/components/Dispatch/TimelineColumn.jsx
  64. dashboard/src/components/Dispatch/DroppableSlot.jsx
  65. dashboard/src/components/Dispatch/DispatchBoard.jsx
  66. dashboard/src/pages/Dashboard.jsx
  67. dashboard/src/pages/NotFound.jsx
  68. dashboard/src/App.jsx

Phase 4: n8n Automations (Week 6)
──────────────────────────────────
  69. n8n_workflows/auto_invoice.json
  70. n8n_workflows/low_stock_alert.json
  71. n8n_workflows/import_workflows.sh

Phase 5: Docker + Deploy (Weeks 7-8)
─────────────────────────────────────
  72. docker/Dockerfile.frappe
  73. docker/Dockerfile.frontend
  74. docker/nginx.conf
  75. docker/nginx.frontend.conf
  76. docker/init.sh
  77. docker/seed_data/customer.json
  78. docker/seed_data/technician.json
  79. docker/seed_data/customer_asset.json
  80. docker/seed_data/field_inventory_item.json
  81. docker/seed_data/work_order.json
  82. docker/seed_data/demo_users.json
  83. docker-compose.yml
  84. .env.example
  85. scripts/setup_dev.sh
  86. scripts/reset_demo.sh
  87. scripts/test_endpoints.sh
  88. .gitignore
  89. LICENSE (MIT)
  90. README.md
```

### 7.3 Critical Path Dependencies

```
DocType JSON files ──► bench migrate ──► DocType Python classes ──► api.py
       │                                                              │
       └── (No dependency on each other)                              │
                                                                      ▼
                                                              React API client ←── api.py
                                                                      │
                                                                      ▼
                                                          React Dashboard ←── api.py
                                                                      │
                                                                      ▼
                                                          n8n workflows ──► Frappe webhook
                                                                      │
                                                                      ▼
                                                          Docker Compose ←── all services
                                                                      │
                                                                      ▼
                                                          init.sh ←── all components
                                                                      │
                                                                      ▼
                                                          README.md ←── everything done
```

---

## 8. Key Implementation Guidelines

### 8.1 Code Quality Standards

| Concern | Standard |
|---|---|
| Python style | Black formatter, Flake8 linting, 88 chars max line length |
| JavaScript style | ESLint + Prettier, 100 chars max line length |
| Docstrings | Required for all public API methods and DocType hooks |
| Error handling | All API methods return structured errors, never bare exceptions |
| Type hints | Python type hints for all API functions |
| Component props | PropTypes or JSDoc for all React component props |
| Testing | Frappe unit tests for DocType validations; manual API tests with curl |

### 8.2 Git Workflow

```
Branch Strategy:
  main           — Production-ready (stable)
  develop        — Integration branch
  feature/*      — Individual features (feature/work-order, feature/dashboard)
  fix/*          — Bug fixes

Commit Pattern:
  Conventional Commits: feat:, fix:, docs:, refactor:, chore:

Pull Request Checklist:
  [ ] Code follows style guide
  [ ] Docstrings/comments added
  [ ] Tested with curl/Postman
  [ ] No console.log/print statements
  [ ] `.env` files not committed
```

### 8.3 Frappe-Specific Conventions

```
Naming Convention:
  DocType:      PascalCase (Work Order, Customer Asset)
  Field names:  snake_case (issue_description, assigned_technician)
  API methods:  snake_case (get_assigned_jobs, log_parts_usage)
  Python files: snake_case (work_order.py, field_inventory_item.py)

DocType Best Practices:
  - Use 'name' as primary key (Frappe default)
  - Set 'track_changes: 1' for audit trail on Work Order
  - Set 'search_fields' for quick lookup
  - Never delete data; use 'disabled' or status-based hiding
  - Use 'fetch_from' for auto-fetching linked data (customer_name from Customer)
  - Child tables: always include idx field for ordering
  - Quick Entry: enabled for Work Order (dispatchers create fast)
```

### 8.4 React-Specific Conventions

```
Naming Convention:
  Components:   PascalCase (WorkOrderCard, DispatchBoard)
  Hooks:        camelCase with 'use' prefix (usePolling, useWorkOrders)
  Files:        Same as component name (WorkOrderCard.jsx)
  CSS classes:  Tailwind utility classes (no custom CSS files)
  State:        useReducer for global state, useState for local

Performance:
  - React.memo on WorkOrderCard (re-renders only on prop change)
  - useCallback for drag handlers passed to card components
  - useMemo for SLA calculations (expensive computation)
  - Virtual scrolling for >50 work orders (react-window)

Accessibility:
  - All interactive elements have focus styles
  - Drag-and-drop has keyboard alternative (select + assign dropdown)
  - Color is never sole indicator (add text + icons)
  - ARIA labels on all custom components
  - prefers-reduced-motion: disable drag animations
```

### 8.5 Testing Strategy

```
Frappe Unit Tests (Python):
  Location: frappe_app/field_service/tests/
  Test files:
    - test_work_order.py (create, validate status transitions, SLA calc)
    - test_technician.py (create, validate fields)
    - test_customer_asset.py (create, duplicate serial check)
    - test_field_inventory.py (create, stock deduction)
    - test_api.py (all 7 endpoints, auth, error cases)

Manual API Tests (Bash + curl):
  Location: scripts/test_endpoints.sh
  Tests:
    - Login + get API key
    - Create Work Order
    - Assign technician
    - Update status (Open → Assigned → In Progress → Completed)
    - Log parts usage
    - Verify inventory deduction
    - Verify n8n invoice creation
    - Low stock alert trigger

React Testing:
  - Component rendering tests with vitest + @testing-library/react
  - Key tests: WorkOrderCard renders, drag-and-drop callback fires
  - (Optional for MVP — manual testing prioritized)
```
