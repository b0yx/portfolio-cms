# Product Roadmap — Field Service Management System

---

## Overview

| Phase | Name | Duration | Outcome |
|---|---|---|---|
| **Phase 1** | MVP — Core Operations | Weeks 1-6 | Working end-to-end system: WO → Dispatch → Complete → Invoice |
| **Phase 2** | Enhanced — Intelligence & Visibility | Weeks 7-12 | Smarter dispatch, customer self-service, real-time tracking |
| **Phase 3** | Advanced — Scale & Polish | Weeks 13-18 | Enterprise features, mobile app, marketplace readiness |

---

## Phase 1: MVP — Core Operations (Weeks 1-6)

**Theme:** "From creation to cash — the essential workflow works."

### Week 1-2: Frappe App Foundation
- Scaffold `field_service` Frappe app
- Create DocTypes: Work Order, Technician, Customer Asset, Field Inventory Item
- Define DocType relationships (links, child tables)
- Set up status workflow (Open → Assigned → In Progress → Completed)
- Implement basic validations and permissions
- Write tests for DocType creation and validations
- **Milestone:** All DocTypes created, can create a Work Order in Frappe UI

### Week 3: REST API + Technician Flow
- Implement `get_assigned_jobs`, `update_job_status`, `log_parts_usage`, `get_technicians_available`
- Add server-side business logic: labor cost calc, parts deduction
- Add technician status auto-update (On Job when status = In Progress)
- Test all endpoints with curl/Postman
- **Milestone:** Can complete a work order end-to-end via API

### Week 4-5: React Dispatch Dashboard
- Scaffold React + Vite + Tailwind CSS project
- Build work order list panel (left side, grouped by priority)
- Build technician timeline view (right side)
- Implement drag-and-drop for assignment (react-beautiful-dnd)
- Integrate with Frappe REST API (fetch WOs, fetch techs, assign)
- Add SLA timer and color coding
- Polling for real-time updates (30s interval)
- **Milestone:** Dispatcher can visually manage work orders

### Week 5 (cont.): n8n Automations
- Set up n8n Docker service
- Create auto-invoice workflow (Frappe webhook → calculate costs → ERPNext Sales Invoice)
- Create low-stock alert workflow (cron → query stock → email)
- Test end-to-end: complete WO → invoice created → email sent
- **Milestone:** Invoicing is fully automated

### Week 6: Docker + Documentation + Integration Testing
- Write `docker-compose.yml` (frappe, mariadb, redis, n8n, frontend, nginx)
- Write `init.sh` (auto-setup: site creation, app install, DB migrate, seed data)
- Create seed data (3 customers, 4 technicians, 5 assets, 10 inventory items, 8 sample WOs)
- Write README with architecture diagram, setup instructions, demo walkthrough
- Full integration test: clean docker-compose up → verify all services → run demo
- **Milestone:** `docker compose up` = fully working FSM demo

### Phase 1 Gate Criteria
- [ ] End-to-end demo runs in < 5 minutes
- [ ] All must-have user stories pass acceptance criteria
- [ ] React dashboard shows live data
- [ ] n8n auto-invoices work correctly
- [ ] Docker Compose works on a clean Linux machine
- [ ] README is complete

---

## Phase 2: Enhanced — Intelligence & Visibility (Weeks 7-12)

**Theme:** "Smarter operations, happier customers."

### Week 7-8: Auto-Suggest Technician Algorithm
- Implement scoring algorithm:
  - Skill match (required, score 40)
  - Proximity (zip code zone match, score 30)
  - Current job load (capacity remaining, score 20)
  - First-time fix rate historical (score 10)
- Display top 3 suggestions with match % in dispatch dashboard
- Allow dispatcher to accept suggestion or override
- **Milestone:** One-click best-tech assignment

### Week 8-9: SLA Monitoring Dashboard
- Create Frappe Report: "SLA Breach Analysis"
- Add dashboard cards: SLA Breached Today, Avg Response Time
- Add n8n workflow: SLA breach notification (email to dispatcher)
- Extend React dashboard: filter by "SLA Breached"
- **Milestone:** SLA compliance is visible and alerting

### Week 9-10: Customer Portal (React)
- Build React app for customers (separate from dispatch dashboard)
- Login via email + OTP (Frappe API-based auth)
- Views: My Assets, My Work Orders (status + ETA), Service History
- Feature: Submit new service request → creates Work Order (status = Open)
- Feature: Rate completed work (1-5 stars, comment)
- Feature: Download invoice PDF
- **Milestone:** Customers can self-serve

### Week 10-11: Technician Performance Reports
- Frappe Report: "Technician Scorecard"
  - Jobs completed (7d, 30d)
  - Avg completion time
  - First-time fix rate
  - Customer rating avg
  - Revenue generated
- Weekly email report via n8n (cron every Monday)
- **Milestone:** Data-driven performance management

### Week 11-12: WebSocket Real-Time Updates
- Replace polling with WebSocket (Frappe SocketIO)
- React dashboard receives real-time WO status changes
- Technician location polling endpoint (API update from mobile)
- Map view on React dashboard (Leaflet/Mapbox)
- Technician GPS location pins on map (if technician app provides lat/lng)
- **Milestone:** Real-time operations center

### Phase 2 Gate Criteria
- [ ] Auto-suggest works with reasonable accuracy
- [ ] Customer portal deployed and functional
- [ ] Performance reports generated weekly
- [ ] WebSocket updates working on dashboard
- [ ] Map view shows technician locations

---

## Phase 3: Advanced — Scale & Polish (Weeks 13-18)

**Theme:** "Enterprise-ready, extensible, marketable."

### Week 13-14: Mobile App (React Native)
- Build companion mobile app for technicians
- Features: View assigned jobs, job details, navigation (deep link to maps), status updates, parts logging, photo capture, customer signature capture
- Frappe REST API already serves all needed endpoints
- **Milestone:** Technicians can work entirely from phone

### Week 14-15: Advanced Scheduling
- Multi-day work orders (spanning > 1 day)
- Recurring work orders (preventive maintenance schedules)
- Calendar integration (iCal export)
- Shift planning (technician work hours, lunch breaks)
- **Milestone:** PM scheduling fully supported

### Week 15-16: Field Inventory Enhancements
- Inventory transfer between warehouses
- Technician van stock management (each tech has a van inventory)
- Barcode scanning for parts check-in/check-out
- **Milestone:** Full inventory traceability

### Week 16-17: Marketplace & Packaging
- Package Frappe app for Frappe Cloud / GitHub
- Write promotional README with screenshots, demo video link, architecture
- Create `field_service_demo` repo with a ready-to-deploy Docker image
- Write blog post: "Building a Field Service Management System with Frappe + n8n + React"
- **Milestone:** Project is shareable and recruiter-ready

### Week 17-18: Polish & Performance
- Load testing (simulate 50 concurrent dispatchers, 200 technicians)
- Performance optimization (DB indexing, API caching, React memoization)
- Error monitoring (Sentry integration)
- Security audit (permissions, CSRF, XSS)
- Bug bash and final hardening
- **Milestone:** Production-ready quality

### Phase 3 Gate Criteria
- [ ] Mobile app works for end-to-end technician flow
- [ ] Recurring work orders supported
- [ ] All automations stable with error handling
- [ ] Performance test passes (API response < 200ms at 50 concurrent users)
- [ ] Project is publicly visible and well-documented

---

## Summary Timeline

```
Phase 1 (MVP):    ██████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░  6 weeks
Phase 2:          ░░░░░░░░░░░░░░░░██████████████████░░░░░░░░░░  6 weeks (cumulative: 12)
Phase 3:          ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░██████████████  6 weeks (cumulative: 18)
```

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Frappe version compatibility | Medium | High | Pin exact Frappe version, test upgrades in CI |
| Docker Compose complexity | Medium | High | Start simple, add services incrementally |
| n8n workflow breaks silently | Low | Medium | Add error handlers + Slack/email alerts on failure |
| React dashboard performance with 100+ WOs | Low | Medium | Virtual scrolling, paginated API, lazy loading |
| Feature creep during MVP | High | High | Strict scope control (must-have only in Phase 1) |
| Time overrun | Medium | Medium | 3-day buffer built in; cut scope before cutting quality |

---

## How to Present This to Recruiters

**In your resume / portfolio:**
> Built a Field Service Management system from scratch using Frappe/ERPNext (backend), React (dashboard), n8n (automation), and Docker (deployment). Designed and implemented 7 custom DocTypes, 4 REST API endpoints, a real-time drag-and-drop dispatch board, and 2 automated n8n workflows (auto-invoicing, low-stock alerts). The entire system is deployable via a single `docker compose up` command. [GitHub Link]

**In an interview:**
Walk through the architecture:
1. "Frappe handles all business logic and data — it's the source of truth."
2. "React talks to Frappe via REST APIs for real-time dispatch visibility."
3. "n8n acts as the glue — it listens for Frappe events and triggers actions in ERPNext."
4. "Docker ties it all together so anyone can deploy it in 5 minutes."
5. "The REST API is designed so a mobile app (React Native) can be added as a future phase."
