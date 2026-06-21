# MVP Scope — Field Service Management System

---

## MVP Philosophy

Build a **working, demonstrable product** that solves the core problem: a technician receives a job, completes it, and the office gets paid. Everything beyond that is deferred.

The MVP should be **demo-ready in 30 minutes** — spin up `docker compose up`, create a work order, assign a technician, complete it via API, and see the invoice auto-generated.

---

## MVP Features (In Scope)

Only the 🔴 **Must Have** stories from USER_STORIES.md are in scope.

### Frappe Custom App (`field_service`)

**DocTypes:**
| DocType | Fields (key only) | Notes |
|---|---|---|
| **Work Order** | customer (link), asset (link), issue_description, priority, status, scheduled_date, assigned_technician (link), actual_duration (hours), parts_used (child table: item, qty, rate), status_log (child table: status, timestamp, by_user), invoice_link | Status workflow: Open → Assigned → In Progress → Completed |
| **Technician** | employee (link), full_name, phone, email, skills (child: skill_name, proficiency), max_jobs_per_day, status | Status: Available / On Job / Offline |
| **Customer Asset** | customer (link), asset_type, make, model, serial_no, warranty_expiry | Linked to Work Order |
| **Field Inventory Item** | item_code (link to ERPNext Item), part_name, current_stock, reorder_level, unit_of_measure | Stock ledger child table |

**Server-Side Logic:**
- Work Order validation (required fields, only valid status transitions)
- Auto-assign work order ID (WO-YYYY-MM-XXXX)
- On completion: calculate labor cost, log parts consumption
- Permission rules: Dispatcher role (full CRUD on Work Orders), Technician role (read assigned, update status)

**REST API Endpoints (Frappe Whitelisted Methods):**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/method/field_service.api.get_assigned_jobs` | Technician fetches today's jobs |
| PATCH | `/api/method/field_service.api.update_job_status` | Technician updates status + logs duration |
| POST | `/api/method/field_service.api.log_parts_usage` | Technician logs parts consumed |
| GET | `/api/method/field_service.api.get_technicians_available` | Dispatcher fetches available techs |

---

### React Dispatch Dashboard

| Feature | Details |
|---|---|
| Work Order List | Left panel shows unassigned work orders with priority badge, SLA timer |
| Technician Timeline | Right panel: rows per technician, job cards in time slots |
| Drag-and-Drop | Assign unassigned WO to a tech, reschedule assigned jobs |
| Status Colors | Red (SLA breached), Yellow (SLA at 75%), Green (on track) |
| REST Integration | Fetches from Frappe API, polls every 30s |
| Tech Stack | React + Vite + Tailwind CSS + react-beautiful-dnd |

---

### n8n Automations

| Workflow | Trigger | Action | Details |
|---|---|---|---|
| **Auto-Invoice** | Frappe Webhook (Work Order → status = Completed) | Create Sales Invoice in ERPNext | Calculate: hours × tech rate + parts cost. Add line items. Submit invoice. |
| **Low Stock Alert** | Cron (daily at 8 AM) | Query Frappe items where stock < reorder_level → Email admin | Includes list of items, current stock, suggested order qty |

---

### Docker Compose

| Service | Image | Purpose |
|---|---|---|
| `frappe` | frappe/bench:latest | Frappe/ERPNext backend + custom app |
| `mariadb` | mariadb:10.6 | Database |
| `redis-cache` | redis:6 | Cache |
| `redis-socketio` | redis:6 | WebSocket |
| `n8n` | n8nio/n8n:latest | Workflow automation |
| `frontend` | node:18-alpine (build) / nginx (serve) | React dispatch dashboard |
| `nginx` | nginx:alpine | Reverse proxy |

**Included:** `docker-compose.yml`, `.env.example`, `init.sh` (setup script with site creation, app installation, DB migrations, default data seeding).

---

## What's Deferred

| Feature | Deferred To | Reason |
|---|---|---|
| Technician GPS tracking | v2 | Requires mobile app + privacy considerations |
| Auto-suggest technician algorithm | v2 | Complex scoring, not needed for MVP demo |
| Customer portal | v2 | Requires auth flow, lower priority for operational demo |
| SLA monitoring dashboard | v2 | Nice-to-have; MVP shows SLA violations on cards |
| Batch work order creation (CSV) | v3 | Only needed for very high volume |
| Payment reminders (n8n) | v3 | Relies on invoice being overdue, not urgent |
| Technician performance dashboard | v2 | Requires data accumulation |
| WebSocket real-time updates | v2 | Polling is fine for MVP |
| Mobile app (React Native) | v3 | REST API ready in MVP for any mobile client |
| Reports (weekly automated email) | v2 | Can be done manually in MVP |

---

## What's NOT in Scope (Ever)

- Billing / subscription management (ERPNext handles this)
- Payroll integration (out of scope)
- IoT / sensor integration (too niche)
- Multi-language / i18n (not needed for portfolio)
- SSO / SAML (ERPNext auth is sufficient)

---

## MVP Success Criteria

The MVP is **successful** when a first-time user can:

1. Run `docker compose up` and have the full system running in < 30 minutes
2. Log into Frappe and create a Customer, Technician, and Work Order
3. See the work order appear in the React dispatch dashboard
4. Drag-and-drop the work order onto a technician → status changes to "Assigned"
5. Simulate a technician completing the job via API call (`update_job_status`)
6. Verify a Sales Invoice was auto-created in ERPNext (by n8n)
7. Run out of stock on an item → receive a low-stock alert email (n8n)
8. Demo the entire flow end-to-end in under 5 minutes

**Hard criteria:**
- Zero manual steps after `docker compose up`
- All 7 Frappe DocTypes installed and migrated
- React dashboard renders live data from Frappe API
- n8n workflows execute without errors on trigger
- Documentation (`README.md`) with architecture diagram, setup steps, and demo walkthrough

---

## Time Estimate

| Activity | Est. Time | Notes |
|---|---|---|
| Frappe custom app setup + DocTypes | 1 week | Scaffolding, DocType definitions, relationships |
| Work order logic (status workflow, validations, permissions) | 1 week | Server scripts, permission rules, hooks |
| REST API endpoints for mobile | 4 days | 4 whitelisted methods |
| React dispatch dashboard (core drag-and-drop) | 2 weeks | Vite + React + Tailwind + DnD integration |
| n8n auto-invoice workflow | 3 days | Webhook setup, ERPNext API integration |
| n8n low-stock alert workflow | 1 day | Cron + email |
| Docker Compose setup | 3 days | Multi-service orchestration, health checks |
| Setup script + seed data | 2 days | init.sh, demo data |
| README + Documentation | 2 days | Architecture, setup guide, demo script |
| Buffer / unforeseen issues | 3 days | |

**Total: ~6 weeks (full-time)**

**Part-time estimate (evenings + weekends):** ~10-12 weeks

---

## Development Sequence (Recommended Order)

| Week | Deliverable |
|---|---|
| 1-2 | Frappe app: DocTypes, relationships, validations, permissions |
| 3 | REST API endpoints + testing with curl/Postman |
| 4-5 | React dispatch dashboard (core DnD, API integration) |
| 5 | n8n workflows (auto-invoice, low-stock alert) |
| 6 | Docker Compose, setup script, seed data, README, final integration testing |
