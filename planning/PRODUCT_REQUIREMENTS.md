# Product Requirements Document
## Field Service Management (FSM) System — Frappe App + React Dashboard + n8n Automations

---

## 1. Business Problem

Small-to-medium service organizations (HVAC, electrical, plumbing, IT support, equipment maintenance) rely on spreadsheets, phone calls, and paper tickets to manage field technicians. This leads to:

- **Delayed dispatching** — dispatchers waste 2-3 hours/day manually assigning jobs.
- **Lost revenue** — 15-20% of work orders are never invoiced because paperwork gets lost.
- **Poor visibility** — managers don't know where technicians are or if jobs are on track.
- **Inventory leakage** — parts used in the field are never deducted from inventory.
- **No audit trail** — customer disputes can't be resolved without service visit records.

A purpose-built FSM system eliminates these gaps by digitizing the end-to-end workflow: work order creation → intelligent dispatch → technician mobile access → real-time status tracking → automated invoicing → inventory sync.

---

## 2. Target Users & Personas

### Persona 1: Diana the Dispatcher (Primary User)
- **Role:** Dispatcher / Operations Manager
- **Pain points:** Juggling spreadsheets, sticky notes, and phone calls to schedule 15+ technicians daily. No visibility into job status until technicians call in.
- **Needs:** A single dashboard showing all work orders, technician availability, and real-time status. Drag-and-drop assignment. Alerts when jobs run over.
- **Skills:** Tech-savvy but not a developer. Uses Excel daily.
- **Goal:** Reduce dispatch time per job from 8 min to < 2 min.

### Persona 2: Tony the Technician (Secondary User)
- **Role:** Field technician (mobile, onsite)
- **Pain points:** Driving back to the office to pick up work orders. Calling the dispatcher for customer details. Forgetting to log parts used.
- **Needs:** A mobile-friendly interface to view assigned jobs, customer info, job instructions. Ability to mark jobs complete and log parts used.
- **Skills:** Comfortable with smartphones. Not desk-bound.
- **Goal:** Complete 1 more job per day by eliminating admin friction.

### Persona 3: Anita the Admin (Financial/Back-Office)
- **Role:** Accounts / Admin Manager
- **Pain points:** Manually creating invoices from paper job sheets. Chasing technicians for missing signatures. No way to verify parts billed vs parts used.
- **Needs:** Auto-generated invoices from completed work orders. Reports on technician productivity and revenue per job.
- **Skills:** Comfortable with ERPNext accounting modules.
- **Goal:** Reduce invoicing time by 80%.

### Persona 4: Carlos the Customer (External)
- **Role:** Business owner whose equipment is being serviced
- **Pain points:** Calling to ask when the technician will arrive. No record of what was done or what parts were replaced.
- **Needs:** A simple customer portal to view upcoming visits, service history, and download invoices.
- **Skills:** Basic web browsing.
- **Goal:** Self-serve status and history without calling the office.

---

## 3. Core Features (by Domain)

### A. Work Order Management
- Create, edit, close work orders with status workflow (Open → Assigned → In Progress → Completed → Billed)
- Attach images, documents, customer notes
- Work order types: Repair, Installation, Preventive Maintenance, Emergency
- SLA tracking (response time, resolution time)

### B. Technician Management
- Technician profile with skills, certifications, availability calendar
- Capacity tracking (max jobs per day, geographic zone)
- Mobile REST API for job view, status updates, parts logging

### C. Dispatch & Scheduling
- Drag-and-drop dispatch board (React-based)
- Auto-suggest technician based on skills + proximity + availability
- Real-time status updates via WebSocket/polling

### D. Customer Asset Management
- Register customer sites and equipment (make, model, serial, warranty)
- Link work orders to specific assets
- Service history per asset

### E. Field Inventory Management
- Track stock of commonly used parts (filters, cables, connectors, etc.)
- Auto-deduct parts when technician logs usage on a work order
- Low-stock alerts sent via n8n (email/Slack)

### F. Invoicing & Billing (n8n Integration)
- On work order completion, n8n workflow creates Sales Invoice in ERPNext
- Auto-calculate labor (based on technician rate × hours logged) + parts
- Email invoice to customer

### G. Reporting & Analytics
- Technician productivity (jobs/day, avg completion time)
- Revenue per technician, per customer, per asset type
- Work order aging report
- First-time fix rate

---

## 4. Success Metrics (KPIs)

| Metric | Target (post-MVP) | How Measured |
|---|---|---|
| Time to dispatch a work order | < 2 min (from creation to assigned) | System logs |
| Technician jobs completed per day | +25% vs baseline | Work order reports |
| Invoicing cycle time | Same-day (vs 3-5 days manual) | n8n execution log |
| Inventory accuracy | > 95% (physical count matches system) | Monthly audit |
| Customer satisfaction | > 4.5 / 5 on post-service survey | Survey results |

---

## 5. Competitive Landscape

| Product | Pros | Cons | Differentiator |
|---|---|---|---|
| **Salesforce Field Service** | Enterprise-grade, AI-powered scheduling | Very expensive ($300+/user/mo), heavy setup | Our solution is open-source + Frappe-native |
| **ServiceMax** | Deep asset management | Requires Salesforce license | We're self-hosted, no per-user license cost |
| **Zoho FSM** | Good SMB fit, integrated with Zoho | Limited customization, data leaves your infra | Full control via Frappe customizations |
| **Housecall Pro** | Excellent UX, mobile-first | No ERP integration, no inventory | ERPNext-native → seamless accounting |
| **Excel / Paper** | Cost = 0 | Everything manual | Even MVP beats this by 10x |

**Our positioning:** Open-source, self-hosted FSM deeply integrated with ERPNext accounting — ideal for SMBs who need an all-in-one ERP + field service solution at a fraction of enterprise cost.

---

## 6. Why This Project Attracts Recruiters

This project is intentionally designed to hit **every checkbox** on job descriptions for the user's target roles:

| Skill | Demonstrated By |
|---|---|
| **Frappe / ERPNext** | Custom DocTypes (Technician, WorkOrder, ServiceVisit, CustomerAsset, FieldInventory), custom server scripts, permission rules, report builder reports |
| **Python / Backend** | Frappe whitelisted methods (REST APIs), business logic in DocType hooks, validation logic |
| **React / Frontend** | Dispatcher dashboard (real-time drag-and-drop dispatch board), customer portal |
| **n8n / Automation** | Work order → invoice workflow, low-stock alerts, SLA breach notifications, technician SMS dispatches |
| **Docker** | docker-compose.yml with frappe-bench, n8n, Redis, MariaDB/PostgreSQL, React app |
| **Linux** | Deployment scripts, CI/CD pipeline, cron jobs for periodic tasks (SLA checks, report generation) |
| **REST API Design** | Technician mobile app API endpoints (GET /assigned-jobs, PATCH /update-status, POST /log-parts) |
| **Full-Stack Integration** | React ←→ Frappe REST API ←→ n8n webhooks ←→ ERPNext |
| **System Architecture** | Clean separation: Frappe (backend + DB), React (frontend), n8n (workflow glue), Docker (infrastructure) |

**Recruiter takeaway:** This project proves the candidate can own an entire product vertical — from database schema design to frontend UI to automation workflows to production deployment. That is rare and highly valuable.
