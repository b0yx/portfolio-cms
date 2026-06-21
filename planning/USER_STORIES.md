# User Stories — Field Service Management System

---

## Epics

| Epic ID | Epic Name | Description |
|---|---|---|
| E-1 | Work Order Management | Create, track, and complete service work orders end-to-end |
| E-2 | Technician Management | Manage technician profiles, skills, and availability |
| E-3 | Dispatch & Scheduling | Assign work orders to technicians based on skills and capacity |
| E-4 | Customer Asset Management | Register and track customer equipment and service history |
| E-5 | Field Inventory Management | Track parts inventory linked to work orders |
| E-6 | Invoicing & Billing Automation | Auto-generate invoices from completed work orders |
| E-7 | Dashboard & Reporting | Real-time operational visibility and analytics |
| E-8 | Customer Portal | Self-service portal for customers |

---

## Story Format
`[Priority]` = 🔴 Must Have | 🟡 Should Have | 🟢 Could Have

---

## Epic E-1: Work Order Management

### E-1.1 🔴 Create Work Order
**As a** Dispatcher
**I want** to create a work order with customer details, issue description, asset info, and priority
**So that** I can record service requests systematically
**Acceptance Criteria:**
- Form captures: customer (link to ERPNext Customer), contact person, site address, asset (link to CustomerAsset), issue description, priority (Low/Medium/High/Emergency), work order type (Repair/Installation/PM/Emergency), scheduled date
- Work order gets status "Open" on creation
- Required fields: Customer, Issue Description (min 10 chars)
- Auto-generates a sequential Work Order ID (WO-YYYY-MM-XXXX)
- Attachments supported (images, PDFs)

### E-1.2 🔴 Work Order Status Workflow
**As a** Dispatcher
**I want** to move work orders through a defined status workflow
**So that** I can track progress at a glance
**Acceptance Criteria:**
- Statuses: Open → Assigned → In Progress → Completed → Billed → Closed
- Only valid transitions allowed (e.g., cannot jump from Open to Completed)
- Status change is timestamped and logged in a child table (Status Log)
- Permission: Dispatchers can change any status; Technicians can only set In Progress and Completed

### E-1.3 🔴 View Work Order Details
**As a** Dispatcher
**I want** to open any work order and see its full details, status history, attached files, and technician notes
**So that** I can answer customer queries without calling the technician
**Acceptance Criteria:**
- Read-only view with all fields, status timeline, activity log
- Shows linked invoice (if billed)
- Searchable by Work Order ID, customer name, technician name

### E-1.4 🟡 SLA Monitoring on Work Orders
**As a** Dispatcher
**I want** the system to track SLA breach based on priority and response time
**So that** I can prioritize overdue jobs
**Acceptance Criteria:**
- SLA targets: Emergency = 1h, High = 4h, Medium = 24h, Low = 48h
- Work order card shows red badge if SLA breached
- Report: Work Orders with SLA Breach

### E-1.5 🟢 Batch Work Order Creation
**As a** Dispatcher
**I want** to upload a CSV of work orders to create them in bulk
**So that** I can handle large service requests quickly
**Acceptance Criteria:**
- CSV upload with template validation
- Error report for failed rows

---

## Epic E-2: Technician Management

### E-2.1 🔴 Technician Profile DocType
**As an** Admin
**I want** to create technician profiles with skills, contact info, and certifications
**So that** I can assign the right person to each job
**Acceptance Criteria:**
- Fields: Name, Employee ID (link to ERPNext Employee), Phone, Email, Skills (Table: Skill Name, Proficiency), Certifications (Table: Cert Name, Expiry Date), Max Jobs Per Day, Default Zone
- Status: Available / On Job / Offline / Leave
- Calendar view of availability

### E-2.2 🔴 Technician Assignment
**As a** Dispatcher
**I want** to assign one or more technicians to a work order
**So that** I know who is responsible
**Acceptance Criteria:**
- Can select from list of available technicians (status = Available)
- Filter by skill match (e.g., only show technicians with "HVAC" skill for HVAC work orders)
- Show current job count for the day (capacity check)
- Assignment timestamp logged

### E-2.3 🟡 Technician Performance Dashboard
**As an** Admin
**I want** to see each technician's job completion rate, avg time per job, and customer ratings
**So that** I can evaluate performance
**Acceptance Criteria:**
- Report: Jobs Completed (7d / 30d), Avg Completion Time, First-Time Fix Rate
- Chart: Jobs per day trend

---

## Epic E-3: Dispatch & Scheduling

### E-3.1 🔴 React Dispatch Board (Dashboard)
**As a** Dispatcher
**I want** a real-time drag-and-drop dispatch board showing all work orders and technicians
**So that** I can visually assign and schedule jobs
**Acceptance Criteria:**
- Left panel: Unassigned work orders (grouped by priority)
- Main area: Timeline view with technician rows and job cards on time slots
- Drag work order from left panel onto a technician's timeline → auto-assigns
- Drag to reschedule (change time slot for an assigned job)
- Colors: Red = SLA breached, Yellow = SLA at 75% time, Green = On track
- Data fetched from Frappe REST API (frappe whitelisted methods)
- Polls every 30s for status updates (or WebSocket for real-time)

### E-3.2 🟡 Auto-Suggest Technician
**As a** Dispatcher
**I want** the system to suggest the best technician for a work order
**So that** I can dispatch faster and optimally
**Acceptance Criteria:**
- Algorithm: (1) Skill match required, (2) Within geographic zone, (3) Lowest current job count, (4) Highest first-time fix rate
- Show top 3 suggestions with match score (%)

### E-3.3 🟢 Technician GPS Location Tracking
**As a** Dispatcher
**I want** to see technician locations on a map in real-time
**So that** I can dispatch the nearest available technician for emergency jobs
**Acceptance Criteria:**
- Map pins showing technician location (updated via mobile API)
- ETA calculation based on distance to job site
- Requires technician opt-in (privacy)

---

## Epic E-4: Customer Asset Management

### E-4.1 🔴 Customer Asset DocType
**As a** Dispatcher
**I want** to register customer equipment with make, model, serial number, warranty info
**So that** I can link service history to specific assets
**Acceptance Criteria:**
- Fields: Customer (link), Site Address, Asset Type (HVAC / Electrical / Plumbing / IT / Other), Make, Model, Serial Number, Installation Date, Warranty Expiry, Last Service Date
- Link to Work Order (each work order can reference one asset)
- Service history timeline per asset (read-only list of completed work orders)

### E-4.2 🟡 Warranty Check on Work Order
**As a** Dispatcher
**I want** the system to flag if an asset is under warranty when creating a work order
**So that** I can inform the customer about warranty coverage
**Acceptance Criteria:**
- Banner on work order form if warranty is valid
- "Bill to Warranty" checkbox (vs bill to customer)

---

## Epic E-5: Field Inventory Management

### E-5.1 🔴 Field Inventory DocType
**As an** Admin
**I want** to maintain a catalog of commonly used field parts with stock quantities
**So that** I can track inventory
**Acceptance Criteria:**
- Fields: Item Code (link to ERPNext Item), Part Name, Current Stock, Reorder Level, Unit of Measure, Bin Location
- Stock transactions (In / Out) logged in a Stock Ledger child table

### E-5.2 🔴 Parts Usage on Work Order
**As a** Technician
**I want** to log parts used during a service visit
**So that** inventory is automatically deducted and the customer is billed correctly
**Acceptance Criteria:**
- During work order completion, technician can add line items: Part, Quantity, Unit Price
- Submits via REST API from mobile
- Validates stock availability before deducting
- Creates Stock Entry (consumption) in ERPNext on submission

### E-5.3 🟡 Low Stock Alert (n8n)
**As an** Admin
**I want** to receive an alert when any part falls below its reorder level
**So that** I can reorder before running out
**Acceptance Criteria:**
- n8n workflow: daily cron → check Frappe API for items where stock < reorder level → send email to admin
- Also send Slack notification (optional webhook)

---

## Epic E-6: Invoicing & Billing Automation

### E-6.1 🔴 n8n: Auto-Invoice on Work Order Completion
**As an** Admin
**I want** a Sales Invoice to be auto-created in ERPNext when a work order is marked Completed
**So that** I save hours of manual invoicing
**Acceptance Criteria:**
- n8n workflow triggers on Frappe Webhook (doc_event = "on_update", condition: status changed to "Completed")
- Workflow: Fetch work order → Calculate labor cost (hours × technician hourly rate) → Calculate parts cost → Fetch customer ERPNext Customer → Create Sales Invoice in ERPNext → Add line items (Labor, Parts) → Save & Submit
- Invoice references Work Order ID in custom field
- Invoice status tracked on work order (linked)

### E-6.2 🟡 n8n: Email Invoice to Customer
**As an** Admin
**I want** the invoice to be automatically emailed to the customer
**So that** I don't have to send it manually
**Acceptance Criteria:**
- n8n step after invoice creation: Fetch customer email from ERPNext → Send email with PDF attachment of invoice → Log notification in work order activity

### E-6.3 🟢 n8n: Payment Reminder Workflow
**As an** Admin
**I want** automatic reminders for overdue invoices
**So that** cash flow improves
**Acceptance Criteria:**
- n8n cron: daily → query ERPNext for unpaid invoices past due date → send reminder email → stop after 3 reminders

---

## Epic E-7: Dashboard & Reporting

### E-7.1 🔴 Operations Dashboard (Frappe Report)
**As a** Dispatcher
**I want** a real-time summary showing open work orders, technician status, and SLA alerts
**So that** I can manage the day's operations at a glance
**Acceptance Criteria:**
- Cards: Total Open WOs, SLA Breached (count), Techs Available / On Job / Offline
- Table: Work orders due today with status and assigned tech
- Auto-refresh every 60s

### E-7.2 🟡 Weekly Performance Report
**As an** Admin
**I want** a weekly automated report showing key metrics
**So that** I can review operations without manual data gathering
**Acceptance Criteria:**
- n8n cron: every Monday → generate report data from Frappe → format as HTML table → email to admin
- Metrics: WOs completed, avg completion time, revenue, top technician, overdue WOs

---

## Epic E-8: Customer Portal

### E-8.1 🟢 Customer Portal (React)
**As a** Customer
**I want** to log in and see my open work orders, service history, and invoices
**So that** I don't need to call the office for updates
**Acceptance Criteria:**
- Login via email + OTP (or API token)
- View: My Assets, My Work Orders (with status), Service History, Download Invoice PDF
- Submit new service request (creates work order with status Open)
- Rate completed service (1-5 stars with comment)

---

## Story Mapping Summary

| Epic | Must Have 🟢 | Should Have 🟡 | Could Have 🟢 |
|---|---|---|---|
| E-1 Work Orders | E-1.1, E-1.2, E-1.3 | E-1.4 | E-1.5 |
| E-2 Technicians | E-2.1, E-2.2 | E-2.3 | — |
| E-3 Dispatch | E-3.1 | E-3.2 | E-3.3 |
| E-4 Assets | E-4.1 | E-4.2 | — |
| E-5 Inventory | E-5.1, E-5.2 | E-5.3 | — |
| E-6 Invoicing | E-6.1 | E-6.2 | E-6.3 |
| E-7 Reporting | E-7.1 | E-7.2 | — |
| E-8 Customer Portal | — | — | E-8.1 |

**Total Must Have: 12 | Should Have: 5 | Could Have: 3**
