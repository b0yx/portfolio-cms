# Database Design — Field Service Management System

---

## Table of Contents

1. [Entity Relationship Diagram](#1-entity-relationship-diagram)
2. [DocType Definitions](#2-doctype-definitions)
3. [Field Specifications](#3-field-specifications)
4. [Child Tables](#4-child-tables)
5. [Indexes & Performance](#5-indexes--performance)
6. [Permissions](#6-permissions)
7. [Data Integrity & Validation Rules](#7-data-integrity--validation-rules)
8. [Seed Data Strategy](#8-seed-data-strategy)

---

## 1. Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                         ENTITY RELATIONSHIP DIAGRAM                                   │
│                         Field Service Management System                               │
│                                                                                      │
│                                                                                      │
│  ┌─────────────────────────────┐                                                     │
│  │        TECHNICIAN           │                                                     │
│  ├─────────────────────────────┤       ┌───────────────────────────────────┐         │
│  │ name (PK, auto)             │──────┐│       CUSTOMER (ERPNext)          │         │
│  │ employee (link→Employee)    │      ││  ┌─────────────────────────────┐  │         │
│  │ full_name (Data)            │      ││  │ name (PK)                   │  │         │
│  │ phone (Data)                │      ││  │ customer_name (Data)        │  │         │
│  │ email (Data)                │      └──│ customer_group (Link)        │  │         │
│  │ status (Select)             │         │  territory (Link)            │  │         │
│  │ max_jobs_per_day (Int)      │         │  ...                         │  │         │
│  │ zone (Data)                 │         └─────────────────────────────┘  │         │
│  │ hourly_rate (Currency)      │                    │ 1                    │         │
│  │ user (Link→User)            │                    │                     │         │
│  └─────────────┬───────────────┘                    │                     │         │
│                │ 1                                  │                     │         │
│                │                                    │                     │         │
│                │ 1:N                                │ 1:N                  │         │
│                │                                    ▼                     │         │
│                │         ┌───────────────────────────────────┐            │         │
│                │         │          WORK ORDER                │            │         │
│                │         ├───────────────────────────────────┤            │         │
│                └─────────│ name (PK, auto: WO-YYYY-MM-XXXX)  │            │         │
│                          │ customer (Link→Customer)         │◄───────────┘         │
│                          │ asset (Link→Customer Asset)      │            │         │
│                          │ assigned_technician (Link→Tech)  │◄───────────┘         │
│                          │ issue_description (Text Editor)  │                     │
│                          │ work_type (Select)               │                     │
│                          │ priority (Select)                │                     │
│                          │ status (Select)                  │                     │
│                          │ scheduled_date (Date)            │                     │
│                          │ scheduled_time (Time)            │                     │
│                          │ estimated_duration (Float)       │                     │
│                          │ actual_duration (Float)          │                     │
│                          │ site_address (Small Text)        │                     │
│                          │ contact_person (Data)            │                     │
│                          │ contact_phone (Data)             │                     │
│                          │ invoice_link (Link→Sales Invoice)│                     │
│                          │ sla_deadline (Datetime)          │                     │
│                          │ customer_rating (Int)            │                     │
│                          │ customer_feedback (Small Text)   │                     │
│                          └──────────┬───────────────────────┘                     │
│                                     │                                              │
│                          ┌──────────┴──────────┐                                   │
│                          │                     │                                   │
│                          │ 1:N                 │ 1:N                               │
│                          ▼                     ▼                                   │
│           ┌─────────────────────────┐  ┌─────────────────────────┐                 │
│           │     PARTS USED          │  │      STATUS LOG         │                 │
│           │     (Child Table)       │  │     (Child Table)       │                 │
│           ├─────────────────────────┤  ├─────────────────────────┤                 │
│           │ parent (Link→Work Order)│  │ parent (Link→Work Order)│                 │
│           │ idx (Int)              │  │ idx (Int)              │                 │
│           │ item_code (Data)       │  │ status (Data)          │                 │
│           │ part_name (Data)       │  │ timestamp (Datetime)   │                 │
│           │ quantity (Int)         │  │ by_user (Data)         │                 │
│           │ unit_price (Currency)  │  │ notes (Small Text)     │                 │
│           │ total (Currency)       │  └─────────────────────────┘                 │
│           └─────────────────────────┘                                             │
│                                                                                   │
│  ┌─────────────────────────────┐        ┌─────────────────────────────┐          │
│  │      CUSTOMER ASSET         │        │   FIELD INVENTORY ITEM      │          │
│  ├─────────────────────────────┤        ├─────────────────────────────┤          │
│  │ name (PK, auto)             │        │ name (PK, auto)             │          │
│  │ customer (Link→Customer)    │        │ item_code (Link→Item)       │          │
│  │ asset_type (Select)         │        │ part_name (Data)            │          │
│  │ make (Data)                 │        │ current_stock (Float)       │          │
│  │ model (Data)                │        │ reorder_level (Float)       │          │
│  │ serial_no (Data)            │        │ unit_of_measure (Data)      │          │
│  │ installation_date (Date)    │        │ bin_location (Data)         │          │
│  │ warranty_expiry (Date)      │        └──────────────┬──────────────┘          │
│  │ last_service_date (Date)    │                        │                         │
│  │ site_address (Small Text)   │                        │ 1:N                     │
│  └─────────────────────────────┘                        ▼                         │
│                                             ┌─────────────────────────┐          │
│                                             │   STOCK LEDGER ENTRY    │          │
│                                             │   (Child Table)         │          │
│                                             ├─────────────────────────┤          │
│                                             │ parent (Link→Inventory) │          │
│                                             │ idx (Int)              │          │
│                                             │ transaction_type (Sel)  │          │
│                                             │ quantity (Float)        │          │
│                                             │ reference_doctype (Data)│          │
│                                             │ reference_name (Data)   │          │
│                                             │ transaction_date (Dt)   │          │
│                                             │ notes (Small Text)      │          │
│                                             └─────────────────────────┘          │
│                                                                                   │
│  ERPNext INTEGRATION (existing DocTypes referenced):                             │
│  ┌─────────────┐  ┌─────────────┐  ┌───────────────┐  ┌───────────────┐        │
│  │   Customer   │  │  Employee   │  │   Item        │  │ Sales Invoice │        │
│  └─────────────┘  └─────────────┘  └───────────────┘  └───────────────┘        │
│                                                                                   │
└─────────────────────────────────────────────────────────────────────────────────────┘

LEGEND:
──────
  (PK)   = Primary Key (Frappe auto-generated `name` field)
  (Link) = Link field (foreign key to another DocType)
  →      = "links to"
  1:N    = One-to-Many relationship
  1      = "one" side of relationship
```

---

## 2. DocType Definitions

### 2.1 Work Order

**DocType Metadata:**
| Property | Value |
|---|---|
| Name | `Work Order` |
| Module | `Field Service` |
| Naming Series | `WO-{YYYY}-{MM}-{####}` |
| Is Table | No (parent DocType) |
| Is Child Table | No |
| Is Submittable | No |
| Is Single | No |
| Track Changes | Yes |
| Search Fields | `customer`, `assigned_technician`, `status` |
| Sort Field | `modified` (descending) |
| Quick Entry | No |

**Fields:**

| # | Fieldname | Label | Type | Options | Mandatory | Default | Description |
|---|---|---|---|---|---|---|---|
| 1 | `naming_series` | Series | Select | `WO-{YYYY}-{MM}-{####}` | Yes | `WO-{YYYY}-{MM}-{####}` | Naming series pattern |
| 2 | `customer` | Customer | Link → `Customer` | — | Yes | — | ERPNext Customer record |
| 3 | `customer_name` | Customer Name | Read Only | — | No | — | Fetched from Customer |
| 4 | `contact_person` | Contact Person | Data | — | No | — | Person on site |
| 5 | `contact_phone` | Contact Phone | Data | — | No | — | Phone number |
| 6 | `site_address` | Site Address | Small Text | — | No | — | Service address |
| 7 | `asset` | Asset | Link → `Customer Asset` | — | No | — | Equipment being serviced |
| 8 | `issue_description` | Issue Description | Text Editor | — | Yes (min 10 chars) | — | Problem description |
| 9 | `work_type` | Work Type | Select | `Repair`\n`Installation`\n`Preventive Maintenance`\n`Emergency` | Yes | `Repair` | Category of work |
| 10 | `priority` | Priority | Select | `Low`\n`Medium`\n`High`\n`Emergency` | Yes | `Medium` | Service priority |
| 11 | `status` | Status | Select | `Open`\n`Assigned`\n`In Progress`\n`Completed`\n`Billed`\n`Closed` | Yes | `Open` | Current status |
| 12 | `assigned_technician` | Assigned Technician | Link → `Technician` | — | No | — | Technician assigned |
| 13 | `scheduled_date` | Scheduled Date | Date | — | Yes | `today` | Date of service |
| 14 | `scheduled_time` | Scheduled Time | Time | — | No | — | Time slot start |
| 15 | `estimated_duration` | Estimated Duration (hrs) | Float | — | Yes | `1.0` | Expected job duration |
| 16 | `actual_duration` | Actual Duration (hrs) | Float | — | No | — | Auto-calculated on completion |
| 17 | `sla_deadline` | SLA Deadline | Datetime | — | No | — | Auto-calculated from priority + created_at |
| 18 | `parts_used` | Parts Used | Table → `Parts Used` | — | No | — | Parts consumed during service |
| 19 | `status_log` | Status Log | Table → `Status Log` | — | No | — | Status change history |
| 20 | `invoice_link` | Invoice Link | Link → `Sales Invoice` | — | No | — | Auto-set by n8n after invoicing |
| 21 | `customer_rating` | Customer Rating | Int | `1-5` | No | — | Post-service rating |
| 22 | `customer_feedback` | Customer Feedback | Small Text | — | No | — | Rating comment |
| 23 | `amended_from` | Amended From | Link → `Work Order` | — | No | — | Frappe amendment tracking |

### 2.2 Technician

**DocType Metadata:**
| Property | Value |
|---|---|
| Name | `Technician` |
| Module | `Field Service` |
| Naming Series | `TECH-{####}` |
| Is Table | No |
| Is Child Table | No |
| Is Submittable | No |
| Track Changes | Yes |
| Search Fields | `full_name`, `phone`, `email` |

**Fields:**

| # | Fieldname | Label | Type | Options | Mandatory | Default |
|---|---|---|---|---|---|---|
| 1 | `naming_series` | Series | Select | `TECH-{####}` | Yes | `TECH-{####}` |
| 2 | `employee` | Employee | Link → `Employee` | — | No | — |
| 3 | `full_name` | Full Name | Data | — | Yes | — |
| 4 | `phone` | Phone | Data | — | Yes | — |
| 5 | `email` | Email | Data | — | Yes | — |
| 6 | `status` | Status | Select | `Available`\n`On Job`\n`Offline`\n`Leave` | Yes | `Available` |
| 7 | `max_jobs_per_day` | Max Jobs Per Day | Int | — | Yes | `4` |
| 8 | `zone` | Default Zone | Data | — | No | — |
| 9 | `hourly_rate` | Hourly Rate | Currency | — | Yes | `50.00` |
| 10 | `skills` | Skills | Table → `Technician Skill` | — | No | — |
| 11 | `certifications` | Certifications | Table → `Technician Certification` | — | No | — |
| 12 | `user` | User | Link → `User` | — | No | — |
| 13 | `first_time_fix_rate` | First-Time Fix Rate | Float (Read Only) | — | No | — |
| 14 | `average_rating` | Average Rating | Float (Read Only) | — | No | — |

### 2.3 Customer Asset

**DocType Metadata:**
| Property | Value |
|---|---|
| Name | `Customer Asset` |
| Module | `Field Service` |
| Naming Series | `ASSET-{####}` |
| Is Table | No |
| Is Child Table | No |
| Track Changes | Yes |
| Search Fields | `make`, `model`, `serial_no` |

**Fields:**

| # | Fieldname | Label | Type | Options | Mandatory | Default |
|---|---|---|---|---|---|---|
| 1 | `naming_series` | Series | Select | `ASSET-{####}` | Yes | `ASSET-{####}` |
| 2 | `customer` | Customer | Link → `Customer` | — | Yes | — |
| 3 | `asset_type` | Asset Type | Select | `HVAC`\n`Electrical`\n`Plumbing`\n`IT`\n`Other` | Yes | `Other` |
| 4 | `make` | Make | Data | — | Yes | — |
| 5 | `model` | Model | Data | — | Yes | — |
| 6 | `serial_no` | Serial Number | Data | — | Yes | — |
| 7 | `installation_date` | Installation Date | Date | — | No | — |
| 8 | `warranty_expiry` | Warranty Expiry | Date | — | No | — |
| 9 | `last_service_date` | Last Service Date | Date (Read Only) | — | No | — |
| 10 | `site_address` | Site Address | Small Text | — | No | — |

### 2.4 Field Inventory Item

**DocType Metadata:**
| Property | Value |
|---|---|
| Name | `Field Inventory Item` |
| Module | `Field Service` |
| Naming Series | `INV-{####}` |
| Is Table | No |
| Is Child Table | No |
| Track Changes | Yes |
| Search Fields | `part_name`, `item_code` |

**Fields:**

| # | Fieldname | Label | Type | Options | Mandatory | Default |
|---|---|---|---|---|---|---|
| 1 | `naming_series` | Series | Select | `INV-{####}` | Yes | `INV-{####}` |
| 2 | `item_code` | Item Code | Link → `Item` | — | Yes | — |
| 3 | `part_name` | Part Name | Data | — | Yes | — |
| 4 | `current_stock` | Current Stock | Float | — | Yes | `0` |
| 5 | `reorder_level` | Reorder Level | Float | — | Yes | `10` |
| 6 | `unit_of_measure` | Unit of Measure | Data | — | Yes | `Pcs` |
| 7 | `bin_location` | Bin Location | Data | — | No | — |
| 8 | `stock_ledger` | Stock Ledger | Table → `Stock Ledger Entry` | — | No | — |

---

## 3. Field Specifications

### 3.1 Field Types Reference

| Frappe Type | SQL Column Type | Usage |
|---|---|---|
| `Data` | `VARCHAR(140)` | Short text (names, phone, email) |
| `Small Text` | `TEXT` | Longer text (addresses, notes) |
| `Text Editor` | `LONGTEXT` | Rich text with HTML formatting |
| `Int` | `INT(11)` | Integer values |
| `Float` | `DOUBLE` | Decimal values (duration, stock, ratings) |
| `Currency` | `DECIMAL(18,2)` | Money values |
| `Date` | `DATE` | Date without time |
| `Time` | `TIME` | Time without date |
| `Datetime` | `DATETIME` | Date + time |
| `Select` | `VARCHAR(140)` | Dropdown with single selection |
| `Link` | `VARCHAR(140)` | Foreign key to another DocType |
| `Table` | — | Child table (one-to-many) |
| `Read Only` | — | Calculated/fetched value, no DB column |

### 3.2 Field-Level Validation Rules

**Work Order:**
```
  Field                        │ Validation Rule
  ─────────────────────────────┼────────────────────────────────────────────────────
  issue_description            │ Length ≥ 10 characters
  priority                     │ Only valid transitions enforce in validate()
  status                       │ Must follow: Open→Assigned→In Progress→Completed→Billed→Closed
  scheduled_date               │ Must be today or future (can't backdate)
  estimated_duration           │ Must be > 0 and ≤ 12 (reasonable max per job)
  actual_duration              │ Auto-calculated: status_log["In Progress"].timestamp to status_log["Completed"].timestamp
  sla_deadline                 │ Auto-calc: on create based on priority + created_at
  customer_rating              │ Must be 1-5 (only allowed when status = "Completed")
  customer                     │ Must exist in ERPNext Customer table
  assigned_technician          │ Must exist and not be deleted
  invoice_link                 │ Set only by n8n automation (not user-editable)
```

**Technician:**
```
  Field                        │ Validation Rule
  ─────────────────────────────┼────────────────────────────────────────────────────
  email                        │ Must be valid email format
  phone                        │ Must match phone pattern (configurable per region)
  max_jobs_per_day             │ Must be ≥ 1 and ≤ 15
  hourly_rate                  │ Must be ≥ 0
  status                       │ On job update: auto-set to "On Job" when any WO is "In Progress"
  user                         │ Must be unique (one Frappe User per Technician)
```

**Customer Asset:**
```
  Field                        │ Validation Rule
  ─────────────────────────────┼────────────────────────────────────────────────────
  serial_no                    │ Unique per customer (cannot have duplicate serials for same customer)
  warranty_expiry              │ Must be > installation_date if both provided
  make + model + serial_no     │ Together should be unique across all assets
```

**Field Inventory Item:**
```
  Field                        │ Validation Rule
  ─────────────────────────────┼────────────────────────────────────────────────────
  current_stock                │ Must be ≥ 0 (never negative)
  reorder_level                │ Must be ≥ 0 and ≤ (some reasonable max)
  item_code                    │ Must exist in ERPNext Item table
  stock_ledger.quantity        │ In transactions: In = positive, Out = negative
```

### 3.3 Automatic Field Calculations

| DocType | Field | Calculation |
|---|---|---|
| Work Order | `sla_deadline` | `created_at + (priority_sla_map[priority])` where Emergency=1h, High=4h, Medium=24h, Low=48h |
| Work Order | `actual_duration` | Hours between first "In Progress" status_log timestamp and "Completed" status_log timestamp |
| Work Order | `customer_name` | Fetch from `Customer.customer_name` when `customer` is set |
| Technician | `first_time_fix_rate` | (Completed WOs that had only one assignment and no reopen) / Total completed WOs |
| Technician | `average_rating` | AVG of `customer_rating` across completed WOs assigned to this tech |
| Customer Asset | `last_service_date` | MAX of Work Order completion dates linked to this asset |
| Customer Asset | `under_warranty` | If `warranty_expiry >= today` (computed at render time, not stored) |

---

## 4. Child Tables

### 4.1 Parts Used (Child of Work Order)

| # | Fieldname | Label | Type | Options | Mandatory | Default |
|---|---|---|---|---|---|---|
| 1 | `item_code` | Item Code | Data | — | Yes | — |
| 2 | `part_name` | Part Name | Data | — | Yes | — |
| 3 | `quantity` | Quantity | Int | — | Yes | `1` |
| 4 | `unit_price` | Unit Price | Currency | — | Yes | `0.00` |
| 5 | `total` | Total | Currency (Read Only) | — | No | `quantity × unit_price` |

### 4.2 Status Log (Child of Work Order)

| # | Fieldname | Label | Type | Options | Mandatory | Default |
|---|---|---|---|---|---|---|
| 1 | `status` | Status | Data | — | Yes | — |
| 2 | `timestamp` | Timestamp | Datetime | — | Yes | `now` |
| 3 | `by_user` | By User | Data | — | Yes | — |
| 4 | `notes` | Notes | Small Text | — | No | — |

### 4.3 Technician Skill (Child of Technician)

| # | Fieldname | Label | Type | Options | Mandatory | Default |
|---|---|---|---|---|---|---|
| 1 | `skill_name` | Skill Name | Data | — | Yes | — |
| 2 | `proficiency` | Proficiency | Select | `Beginner`\n`Intermediate`\n`Expert` | Yes | `Intermediate` |

### 4.4 Technician Certification (Child of Technician)

| # | Fieldname | Label | Type | Options | Mandatory | Default |
|---|---|---|---|---|---|---|
| 1 | `cert_name` | Certification Name | Data | — | Yes | — |
| 2 | `issued_by` | Issued By | Data | — | No | — |
| 3 | `issue_date` | Issue Date | Date | — | No | — |
| 4 | `expiry_date` | Expiry Date | Date | — | No | — |

### 4.5 Stock Ledger Entry (Child of Field Inventory Item)

| # | Fieldname | Label | Type | Options | Mandatory | Default |
|---|---|---|---|---|---|---|
| 1 | `transaction_type` | Transaction Type | Select | `In`\n`Out` | Yes | — |
| 2 | `quantity` | Quantity | Float | — | Yes | — |
| 3 | `reference_doctype` | Reference DocType | Data | — | No | — |
| 4 | `reference_name` | Reference Name | Data | — | No | — |
| 5 | `transaction_date` | Transaction Date | Datetime | — | Yes | `now` |
| 6 | `notes` | Notes | Small Text | — | No | — |

---

## 5. Indexes & Performance

### 5.1 Database Indexes

| DocType | Field(s) | Index Type | Rationale |
|---|---|---|---|
| Work Order | `status` | BTREE | Filter dashboard by status (Open, Assigned, etc.) |
| Work Order | `assigned_technician` | BTREE | Technician views their assigned WOs |
| Work Order | `customer` | BTREE | Customer lookup in portal |
| Work Order | `scheduled_date` | BTREE | Daily dispatch board query |
| Work Order | `priority` | BTREE | Priority-based sorting on dashboard |
| Work Order | `sla_deadline` | BTREE | SLA breach queries, n8n cron checks |
| Work Order | `status` + `scheduled_date` | COMPOSITE | Dashboard: "open WOs for today" query |
| Work Order | `assigned_technician` + `status` | COMPOSITE | "Tech's active jobs" query |
| Technician | `status` | BTREE | "Available technicians" query |
| Technician | `user` | BTREE | User→Tech lookup for permissions |
| Technician | `zone` | BTREE | Zone-based filtering |
| Customer Asset | `customer` | BTREE | Customer's assets |
| Customer Asset | `serial_no` | BTREE | Unique lookup by serial |
| Customer Asset | `customer` + `serial_no` | UNIQUE COMPOSITE | Prevent duplicate serial per customer |
| Field Inventory Item | `item_code` | BTREE | Inventory lookup by item |
| Field Inventory Item | `current_stock` | BTREE | Low-stock queries |
| Parts Used | `parent` | BTREE | Child table parent lookup |
| Status Log | `parent` | BTREE | Child table parent lookup |
| Status Log | `parent` + `timestamp` | COMPOSITE | Work order timeline |

### 5.2 Frappe Index Configuration

In DocType `.json` file:
```json
{
  "fields": [...],
  "indexes": [
    { "fields": ["status"] },
    { "fields": ["assigned_technician"] },
    { "fields": ["customer"] },
    { "fields": ["scheduled_date"] },
    { "fields": ["priority"] },
    { "fields": ["sla_deadline"] },
    { "fields": ["status", "scheduled_date"] },
    { "fields": ["assigned_technician", "status"] }
  ]
}
```

### 5.3 Query Performance Expectations

| Query Pattern | Frequency | Index Used | Expected Time (<100K rows) |
|---|---|---|---|
| "Open WOs for today" | Every 30s (polling) | `status` + `scheduled_date` | < 50ms |
| "Tech's assigned jobs" | Every 30s (polling) | `assigned_technician` + `status` | < 30ms |
| "Available technicians" | Every 30s (polling) | `status` | < 10ms |
| "Low stock items" | Daily cron | `current_stock` | < 20ms |
| "Customer's WOs" | On demand (portal) | `customer` | < 30ms |
| "SLA breached WOs" | On demand (dashboard) | `sla_deadline` | < 50ms |
| "Customer's assets" | On demand (portal) | `customer` (Customer Asset) | < 10ms |

### 5.4 Data Volume Estimates (MVP + 1 year)

| DocType | Est. Rows/Month | 12-Month Est. | Growth Strategy |
|---|---|---|---|
| Work Order | 500 | 6,000 | Indexes sufficient; archive at 100K |
| Parts Used | 1,000 | 12,000 | Child of WO, parent-indexed |
| Status Log | 3,000 | 36,000 | Child of WO, parent-indexed |
| Technician | — | 50 | Static table; no scaling concern |
| Customer Asset | 100 | 1,200 | Small table |
| Field Inventory Item | — | 200 | Static table |
| Stock Ledger Entry | 1,500 | 18,000 | Child of inventory item |
| Sales Invoice (ERPNext) | 500 | 6,000 | ERPNext already handles this |

---

## 6. Permissions

### 6.1 Role Definitions

**Roles to create in Frappe:**

| Role Name | Description | Desktop Access | Two-Factor Auth |
|---|---|---|---|
| `FSM Manager` | Full system access | Yes | Recommended |
| `FSM Dispatcher` | Dispatch operations | Yes | No |
| `FSM Technician` | Field technician (REST API only for MVP) | No (desktop restricted) | No |
| `FSM Customer` | Customer portal (v2) | No | Yes (OTP) |

### 6.2 DocType Permission Rules

Each DocType's `permissions` array in the `.json` definition:

**Work Order:**
```json
[
  { "role": "FSM Manager",      "select": 1, "read": 1, "write": 1, "create": 1, "delete": 1, "amend": 1, "report": 1, "import": 1, "export": 1 },
  { "role": "FSM Dispatcher",   "select": 1, "read": 1, "write": 1, "create": 1, "delete": 0, "amend": 0, "report": 1, "import": 0, "export": 1 },
  { "role": "FSM Technician",   "select": 1, "read": 1, "write": 1, "create": 0, "delete": 0, "amend": 0, "report": 0, "import": 0, "export": 0 },
  { "role": "FSM Customer",     "select": 1, "read": 1, "write": 0, "create": 1, "delete": 0, "amend": 0, "report": 0, "import": 0, "export": 0 }
]
```

**Technician:**
```json
[
  { "role": "FSM Manager",      "select": 1, "read": 1, "write": 1, "create": 1, "delete": 1, "amend": 1 },
  { "role": "FSM Dispatcher",   "select": 1, "read": 1, "write": 0, "create": 0, "delete": 0 },
  { "role": "FSM Technician",   "select": 1, "read": 1, "write": 0, "create": 0, "delete": 0 }
]
```

**Customer Asset:**
```json
[
  { "role": "FSM Manager",      "select": 1, "read": 1, "write": 1, "create": 1, "delete": 1 },
  { "role": "FSM Dispatcher",   "select": 1, "read": 1, "write": 1, "create": 1, "delete": 0 },
  { "role": "FSM Technician",   "select": 1, "read": 1, "write": 0, "create": 0, "delete": 0 },
  { "role": "FSM Customer",     "select": 1, "read": 1, "write": 0, "create": 0, "delete": 0 }
]
```

**Field Inventory Item:**
```json
[
  { "role": "FSM Manager",      "select": 1, "read": 1, "write": 1, "create": 1, "delete": 1 },
  { "role": "FSM Dispatcher",   "select": 1, "read": 1, "write": 0, "create": 0, "delete": 0 },
  { "role": "FSM Technician",   "select": 1, "read": 1, "write": 0, "create": 0, "delete": 0 }
]
```

### 6.3 Row-Level Permission Rules

In `hooks.py` — `permission_query_conditions`:

```python
# Work Order: Technicians see only their assigned WOs
permission_query_conditions = {
    "Work Order": """
        def work_order_permission(user):
            if "FSM Technician" in frappe.get_roles(user):
                tech = frappe.db.get_value("Technician", {"user": user}, "name")
                if tech:
                    return f"`tabWork Order`.`assigned_technician` = {frappe.db.escape(tech)}"
                return "1=0"  # No technician record → no access
            if "FSM Customer" in frappe.get_roles(user):
                return f"`tabWork Order`.`customer` IN (SELECT `name` FROM `tabCustomer` WHERE `email` = {frappe.db.escape(user)})"
            return ""
    """,
    "Customer Asset": """
        def customer_asset_permission(user):
            if "FSM Customer" in frappe.get_roles(user):
                return f"`tabCustomer Asset`.`customer` IN (SELECT `name` FROM `tabCustomer` WHERE `email` = {frappe.db.escape(user)})"
            return ""
    """
}
```

---

## 7. Data Integrity & Validation Rules

### 7.1 Work Order Status Machine

```
Valid Transitions (enforced in Work Order validate() method):

  ┌─────────┐       ┌──────────┐       ┌─────────────┐       ┌───────────┐       ┌───────┐       ┌────────┐
  │  Open   │──────►│ Assigned  │──────►│ In Progress  │──────►│ Completed │──────►│ Billed │──────►│ Closed │
  └─────────┘       └──────────┘       └─────────────┘       └───────────┘       └───────┘       └────────┘
       │                  │                                        │
       │                  │                                        │
       └──────────────────┴────────────────────────────────────────┘
                        (No backward transitions allowed)

  Allowed Transitions per Role:
  │ From \ To    │ Open │ Assigned │ In Progress │ Completed │ Billed │ Closed │
  │──────────────┼──────┼──────────┼─────────────┼───────────┼────────┼────────│
  │ Open         │  —   │ D,T**    │      —      │     —     │   —    │   —    │
  │ Assigned     │  —   │   —      │     T*      │     —     │   —    │   —    │
  │ In Progress  │  —   │   —      │      —      │    T*     │   —    │   —    │
  │ Completed    │  —   │   —      │      —      │     —     │  n8n   │ M,D   │

  *  T  = Technician can set
  ** D  = Dispatcher can set
  *** M = Manager can set
  **** n8n = Automated (n8n)
  Note: Only valid transitions are allowed. All transitions are logged.

  Enforcement code (in work_order.py validate()):
    VALID_TRANSITIONS = {
        "Open": ["Assigned"],
        "Assigned": ["In Progress"],
        "In Progress": ["Completed"],
        "Completed": ["Billed"],
        "Billed": ["Closed"]
    }
```

### 7.2 Inventory Deduction Logic

```
On parts_usage submission:
  1. Validate: Work Order status must be "In Progress"
  2. For each part in parts_used:
     a. Check Field Inventory Item.current_stock >= quantity
     b. If insufficient: return error with available stock for each item
     c. Deduct: current_stock -= quantity
     d. Create Stock Ledger Entry:
        - transaction_type = "Out"
        - quantity = (negative)
        - reference_doctype = "Work Order"
        - reference_name = work_order_id
        - notes = "Consumed in WO {wo_id}"
  3. Update Work Order parts_used child table
  4. Return success with updated stock levels
```

### 7.3 Invoice Calculation Logic (n8n)

```
On Work Order status → "Completed":
  1. Fetch Work Order (full detail with parts_used)
  2. Fetch Technician (hourly_rate)
  3. Calculate:
     labor_cost = work_order.actual_duration × technician.hourly_rate
     parts_cost = SUM(parts_used.quantity × parts_used.unit_price)
     total = labor_cost + parts_cost
  4. Create Sales Invoice in ERPNext:
     - customer = work_order.customer
     - items = [
         { item_code: "LABOR", qty: actual_duration, rate: hourly_rate },
         { item_code: part.item_code, qty: part.quantity, rate: part.unit_price }
       ]
     - custom_work_order = work_order.name
     - due_date = today + 30 days
  5. Submit invoice (if total > 0)
  6. Update Work Order:
     - invoice_link = invoice.name
     - status = "Billed"
```

---

## 8. Seed Data Strategy

### 8.1 Seed Data Content

For `init.sh` or Frappe fixtures, preload:

| Entity | Count | Purpose |
|---|---|---|
| Customers | 3 | Acme Corp, Beta Industries, Gamma Services |
| Technicians | 4 | 2 HVAC, 1 Electrical, 1 Generalist |
| Customer Assets | 5 | 3 HVAC units, 1 Electrical panel, 1 IT server |
| Field Inventory Items | 10 | Air filters (3 sizes), cables (2 types), connectors (2), refrigerant, thermostat, capacitor |
| Work Orders | 8 | Mix of Open, Assigned, In Progress, Completed, Billed |
| n8n Workflow Definitions | 2 | auto_invoice.json, low_stock_alert.json |

### 8.2 Seed Data Users

| User | Email | Role | Password |
|---|---|---|---|
| Diana Dispatcher | diana@fieldservice.com | FSM Dispatcher | `demo123` |
| Maria Santos | maria@fieldservice.com | FSM Technician | `demo123` |
| Admin User | admin@fieldservice.com | FSM Manager + System Manager | `admin` (Frappe default) |

### 8.3 API Credentials (Generated on Setup)

```
React Dashboard API Key:   {auto_generated_frappe_api_key}
React Dashboard Secret:    {auto_generated_frappe_api_secret}
n8n API Key:               {auto_generated_frappe_api_key}
n8n Secret:                {auto_generated_frappe_api_secret}
n8n Webhook Shared Secret: {auto_generated_random_string}
```
