# Asset Management Accounting System — Specification

## 1. Overview

This system is an **accounting and stock management platform** designed to handle the full lifecycle of stock (products) from quotation through to invoicing. It tracks employees, customers, suppliers, products, and the transactional documents that move stock through the business.

The diagram contains two layers:
- **High-level brainstorm/concept map** — showing the Accounting System broken into Customer Database, Supplier Database, and Supplier's Database sub-concepts.
- **Relational database schema (ERD)** — defining the tables, fields, types, keys, and relationships.

---

## 2. Stock Flow (Primary Business Process)

The stock lifecycle is built around **three product categories**, each with its own flow, all sharing a common Stock pool:

```
═══════════════════════════════════════════════════════════════════════════════
                         PRODUCT INHERITANCE MODEL
═══════════════════════════════════════════════════════════════════════════════

                          tblProduct (Base)
                     ┌──────────┼──────────┐
                     │          │          │
                     ▼          ▼          ▼
             tblItem_Sales  tblItem_Production  tblItem_Internal
             (what we sell) (what we produce)   (internal use)

═══════════════════════════════════════════════════════════════════════════════
                         STOCK IN (How stock enters)
═══════════════════════════════════════════════════════════════════════════════

  ┌─ PURCHASING (all types) ──────────┐   ┌─ PRODUCTION ──────────────────┐
  │                                    │   │                                │
  │  Supplier (tblSupplier)            │   │  BOM (tblBill_of_Materials)    │
  │       │                            │   │       │ defines recipe         │
  │       ▼                            │   │       ▼                        │
  │  Purchase Order (tblPurchase_Order)│   │  Production Order              │
  │       │                            │   │  (tblProduction_Order)         │
  │       ▼                            │   │       │                        │
  │  GRN (tblGoods_Received_Note)      │   │       ├─► raw materials OUT    │
  │       │                            │   │       │   (PRODUCTION_OUT)     │
  │       ▼  stock IN (RECEIPT)        │   │       ▼                        │
  │       ─────────────┐               │   │  finished goods IN             │
  └────────────────────┼───────────────┘   │  (PRODUCTION_IN) ──┐          │
                       │                   └────────────────────┼──────────┘
                       ▼                                        ▼
══════════════════ STOCK (tblStock) ◄── Stock_Movement (tblStock_Movement) ═
                   Warehouse (tblWarehouse)
                       │
                       │
═══════════════════════════════════════════════════════════════════════════════
                         STOCK OUT (How stock leaves)
═══════════════════════════════════════════════════════════════════════════════

  ┌─ SALES FLOW ──────────────────────┐   ┌─ INTERNAL USE ─────────────────┐
  │                                    │   │                                │
  │  Quotation (tblQuotation)          │   │  Internal Requisition          │
  │       │                            │   │  (tblInternal_Requisition)     │
  │       ▼                            │   │       │                        │
  │  Order (tblOrder)                  │   │       ▼  Approved?             │
  │       │  stock RESERVED            │   │       │                        │
  │       ▼                            │   │       ▼                        │
  │  Delivery (tblDelivery)            │   │  Issue stock (INTERNAL_ISSUE)  │
  │       │  stock DISPATCHED          │   │       │                        │
  │       ▼                            │   │       ▼  stock OUT             │
  │  Invoice (tblInvoice)              │   └───────┼────────────────────────┘
  │       │                            │           │
  │       ▼                            │           │
  │  Payment (tblPayment)              │           │
  │                                    │           │
  │  Return → Credit Note → stock IN   │           │
  └────────────────────────────────────┘           │
                                                   │
═══════════════════════════════════════════════════════════════════════════════
```

**Sales Flow:** Quote → Order (reserve) → Delivery (dispatch) → Invoice → Payment
**Production Flow:** BOM → Production Order → Raw materials OUT + Finished goods IN
**Internal Flow:** Requisition → Approval → Issue stock OUT
**Purchasing (all types):** Supplier → PO → GRN → Stock IN
**Returns:** Customer → Return → Credit Note → Stock adjustment IN

---

## 3. Database Tables (Updated with All Corrections & Missing Fields)

> Fields marked with **[NEW]** were not in the original diagram and have been added.
> Fields marked with **[FIXED]** had their data type or name corrected.

### 3.1 tblProduct (Base / Parent Table)

> **Inheritance model:** tblProduct holds shared fields for ALL product types.
> Three child tables extend it via 1:1 FK: `tblItem_Sales`, `tblItem_Production`, `tblItem_Internal`.
> The `Product_type` discriminator determines which child table applies.

| Key | Field            | Type                          | Notes                  |
|-----|------------------|-------------------------------|------------------------|
| PK  | Id               | Int                           |                        |
|     | Name             | Charfield not null             |                        |
|     | SKU              | Charfield unique not null      | **[NEW]** barcode/SKU  |
|     | Description      | TextField                     | **[NEW]**              |
|     | Product_type     | Charfield not null             | **[NEW]** discriminator: `SALES` / `PRODUCTION` / `INTERNAL` |
|     | Category         | Charfield                     | **[NEW]** product group |
|     | Unit_of_measure  | Charfield not null             | **[NEW]** e.g. each, kg, litre |
|     | Cost_price       | DecimalField(10,2)            | **[NEW]** purchase cost |
|     | Type             | Charfield                     | sub-type / classification |
|     | Is_active        | BooleanField default true     | **[NEW]**              |
|     | Created_date     | DateTimeField default now()   | **[NEW]** audit        |
|     | Updated_at       | DateTimeField                 | **[NEW]** audit        |
|     | Created_by       | Int                           | **[NEW]** audit (user) |

> **Note:** `Price` and `Discount` have been **moved** to `tblItem_Sales` (Section 3.29) since only sales items have a customer-facing selling price.

### 3.1a tblItem_Sales (inherits from tblProduct)
| Key | Field              | Type                          | Notes                  |
|-----|--------------------|-------------------------------|------------------------|
| PK  | Id                 | Int                           |                        |
| FK  | Product_id         | Int unique not null            | 1:1 link to tblProduct (Product_type = SALES) |
|     | Selling_price      | DecimalField(10,2) not null    | customer-facing price (was `Price` on tblProduct) |
|     | Discount           | DecimalField(5,2) default 0    | default discount % (was `Discount` on tblProduct) |
|     | Min_selling_price  | DecimalField(10,2)            | floor price — cannot sell below this |
|     | Margin_target_pct  | DecimalField(5,2)             | target margin % for pricing guidance |
|     | Is_quotable        | BooleanField default true     | can this item appear on quotations? |

### 3.1b tblItem_Production (inherits from tblProduct)
| Key | Field                    | Type                          | Notes                  |
|-----|--------------------------|-------------------------------|------------------------|
| PK  | Id                       | Int                           |                        |
| FK  | Product_id               | Int unique not null            | 1:1 link to tblProduct (Product_type = PRODUCTION) |
|     | Yield_quantity           | DecimalField(10,2) default 1  | qty produced per batch |
|     | Batch_size               | Int default 1                 | standard batch size    |
|     | Production_time_minutes  | Int                           | estimated time per batch |
|     | Instructions             | TextField                     | production notes / recipe |

### 3.1c tblItem_Internal (inherits from tblProduct)
| Key | Field              | Type                          | Notes                  |
|-----|--------------------|-------------------------------|------------------------|
| PK  | Id                 | Int                           |                        |
| FK  | Product_id         | Int unique not null            | 1:1 link to tblProduct (Product_type = INTERNAL) |
|     | Department         | Charfield                     | which department uses this |
|     | Budget_code        | Charfield                     | cost centre / budget code |
|     | Consumption_type   | Charfield not null             | Consumable / Asset / Maintenance |
|     | Max_monthly_usage  | Int                           | optional budget control cap |

### 3.2 tblCustomer
| Key | Field            | Type                          | Notes                  |
|-----|------------------|-------------------------------|------------------------|
| PK  | Id               | Int                           |                        |
|     | Name             | Charfield not null             |                        |
|     | Surname          | Charfield                     | **[NEW]**              |
|     | Contact_person   | Charfield                     | **[NEW]** for company accounts |
|     | Type             | Charfield                     |                        |
|     | Id_number        | Charfield                     | **[FIXED]** was Int    |
|     | Reg_number       | Charfield                     | **[FIXED]** was Int    |
|     | Credit_limit     | DecimalField(12,2)            | **[FIXED]** was Int    |
|     | Payment_terms    | Int default 30                | **[NEW]** days (e.g. 30, 60, 90) |
|     | Phone_number1    | Charfield                     | **[FIXED]** was Int — phone numbers should be text |
|     | Phone_number2    | Charfield                     | **[FIXED]** was Int    |
|     | Address_postal   | Charfield                     |                        |
|     | Address_physical | Charfield                     |                        |
|     | Address_email    | EmailField                    | **[FIXED]** was "Type" |
|     | Notes            | TextField                     |                        |
|     | Vat_number       | Charfield                     | **[FIXED]** was Int    |
|     | Tax_number       | Charfield                     | **[FIXED]** was Int    |
|     | Is_active        | BooleanField default true     | **[NEW]**              |
|     | Created_date     | DateTimeField default now()   | **[NEW]** audit        |
|     | Updated_at       | DateTimeField                 | **[NEW]** audit        |
|     | Created_by       | Int                           | **[NEW]** audit        |

### 3.3 tblEmployee
| Key | Field            | Type                          | Notes                  |
|-----|------------------|-------------------------------|------------------------|
| PK  | Id               | Int                           |                        |
|     | Name             | Charfield not null             |                        |
|     | Surname          | Charfield not null             |                        |
|     | Employment_date  | DateField not null             | **[FIXED]** was emplyoment_date |
|     | Id_number        | Charfield not null             | **[FIXED]** was Int    |
|     | Phone_number     | Charfield                     | **[NEW]**              |
|     | Email            | EmailField                    | **[NEW]**              |
|     | Created_date     | DateTimeField default now()   | **[FIXED]** added time |
|     | Active           | BooleanField default true     | **[FIXED]** was Charfield |
|     | Updated_at       | DateTimeField                 | **[NEW]** audit        |
|     | Created_by       | Int                           | **[NEW]** audit        |

### 3.4 tblEmp_Position
| Key | Field      | Type                          | Notes                  |
|-----|------------|-------------------------------|------------------------|
| PK  | Id         | Int                           |                        |
|     | Position   | Charfield not null             |                        |
|     | Active     | BooleanField default true     | **[FIXED]** was Charfield |
|     | Start_date | DateField not null             |                        |
|     | End_date   | DateField null                 |                        |
| FK  | Emp_id     | Int                           |                        |
|     | Created_at | DateTimeField default now()   | **[NEW]** audit        |
|     | Updated_at | DateTimeField                 | **[NEW]** audit        |

### 3.5 tblEmp_Salary
| Key | Field      | Type                          | Notes                  |
|-----|------------|-------------------------------|------------------------|
| PK  | Id         | Int                           |                        |
|     | Salary     | DecimalField(12,2)            | **[FIXED]** was BigInt |
|     | Start_date | DateField not null             |                        |
|     | End_date   | DateField null                 |                        |
|     | Active     | BooleanField default true     | **[FIXED]** was Charfield |
| FK  | Emp_id     | Int                           |                        |
|     | Created_at | DateTimeField default now()   | **[NEW]** audit        |
|     | Updated_at | DateTimeField                 | **[NEW]** audit        |

### 3.6 tblAddress
| Key | Field         | Type                          | Notes                  |
|-----|---------------|-------------------------------|------------------------|
| PK  | Id            | Int                           |                        |
|     | Address_name  | Charfield not null             | e.g. "Head Office", "Warehouse" |
|     | Address_type  | Charfield                     | **[NEW]** postal/physical/delivery |
|     | Address_line1 | Charfield not null             |                        |
|     | Address_line2 | Charfield                     |                        |
|     | City          | Charfield not null             | **[FIXED]** was Int    |
|     | Province      | Charfield                     | **[FIXED]** was Int    |
|     | Postal_code   | Charfield                     | **[NEW]**              |
|     | Country       | Charfield default 'ZA'        | **[FIXED]** was Int    |
| FK  | Cus_id        | Int                           | **[FIXED]** was Charfield |
| FK  | Sup_id        | Int null                      | **[NEW]** supplier addresses too |
|     | Created_at    | DateTimeField default now()   | **[NEW]** audit        |
|     | Updated_at    | DateTimeField                 | **[NEW]** audit        |

### 3.7 tblQuotation
| Key | Field       | Type                          | Notes                  |
|-----|-------------|-------------------------------|------------------------|
| PK  | Id          | Int                           |                        |
|     | Quo_number  | Charfield unique not null      | **[NEW]** e.g. QUO-2026-0001 |
|     | Date        | DateField not null             |                        |
|     | Expiry_date | DateField                     | **[NEW]** quote validity period |
|     | Amount      | DecimalField(12,2)            | **[FIXED]** was Int    |
|     | Vat_amount  | DecimalField(12,2)            | **[NEW]** tax total    |
|     | Total       | DecimalField(12,2)            | **[NEW]** Amount + VAT |
|     | Status      | Charfield not null             | Draft/Sent/Accepted/Rejected/Expired |
|     | Notes       | TextField                     |                        |
| FK  | Cus_id      | Int                           |                        |
| FK  | Emp_id      | Int                           |                        |
|     | Created_at  | DateTimeField default now()   | **[NEW]** audit        |
|     | Updated_at  | DateTimeField                 | **[NEW]** audit        |
|     | Created_by  | Int                           | **[NEW]** audit        |

### 3.8 tblQuo_detail
| Key | Field       | Type                          | Notes                  |
|-----|-------------|-------------------------------|------------------------|
| PK  | Id          | Int                           |                        |
|     | Quantity    | Int not null                   |                        |
|     | Unit_price  | DecimalField(10,2) not null    | **[FIXED]** was Int    |
|     | Discount    | DecimalField(5,2) default 0    | **[FIXED]** was Int    |
|     | Tax_amount  | DecimalField(10,2)            | **[NEW]** per-line tax |
|     | Amount      | DecimalField(12,2)            | **[FIXED]** was untyped |
| FK  | Product_id  | Int                           |                        |
| FK  | Quo_id      | Int                           |                        |
| FK  | Tax_rate_id | Int null                      | **[NEW]** link to tblTax_Rate |

### 3.9 tblOrder
| Key | Field                  | Type                          | Notes                  |
|-----|------------------------|-------------------------------|------------------------|
| PK  | Id                     | Int                           |                        |
|     | Ord_number             | Charfield unique not null      | **[NEW]** e.g. ORD-2026-0001 |
|     | Date                   | DateField not null             |                        |
|     | Expected_delivery_date | DateField                     | **[NEW]**              |
|     | Amount                 | DecimalField(12,2)            | **[FIXED]** was Int    |
|     | Vat_amount             | DecimalField(12,2)            | **[NEW]**              |
|     | Total                  | DecimalField(12,2)            | **[NEW]**              |
|     | Status                 | Charfield not null             | Pending/Confirmed/Partial/Fulfilled/Cancelled |
|     | Notes                  | TextField                     |                        |
| FK  | Cus_id                 | Int                           |                        |
| FK  | Quo_id                 | Int null                      | nullable — order may not originate from quote |
| FK  | Emp_id                 | Int                           |                        |
|     | Created_at             | DateTimeField default now()   | **[NEW]** audit        |
|     | Updated_at             | DateTimeField                 | **[NEW]** audit        |
|     | Created_by             | Int                           | **[NEW]** audit        |

### 3.10 tblOrd_detail
| Key | Field                | Type                          | Notes                  |
|-----|----------------------|-------------------------------|------------------------|
| PK  | Id                   | Int                           |                        |
|     | Quantity_ordered     | Int not null                   |                        |
|     | Unit_price           | DecimalField(10,2) not null    | **[FIXED]** was Int    |
|     | Discount             | DecimalField(5,2) default 0    | **[FIXED]** was Int    |
|     | Tax_amount           | DecimalField(10,2)            | **[NEW]**              |
|     | Amount               | DecimalField(12,2)            | **[FIXED]** was untyped |
|     | Quantity_delivered    | Int default 0                 |                        |
|     | Quantity_outstanding  | Int                           | computed: ordered - delivered |
| FK  | Ord_id               | Int                           |                        |
| FK  | Product_id           | Int                           |                        |
| FK  | Tax_rate_id          | Int null                      | **[NEW]**              |

### 3.11 tblDelivery
| Key | Field           | Type                          | Notes                  |
|-----|-----------------|-------------------------------|------------------------|
| PK  | Id              | Int                           |                        |
|     | Del_number      | Charfield unique not null      | **[NEW]** e.g. DEL-2026-0001 |
|     | Created_date    | DateTimeField default now()   |                        |
|     | Delivery_date   | DateField                     |                        |
|     | Delivery_method | Charfield                     | **[NEW]** own fleet / courier / collect |
|     | Tracking_number | Charfield                     | **[NEW]**              |
|     | Status          | Charfield not null             | Pending/In Transit/Delivered/Failed |
|     | Notes           | TextField                     | **[FIXED]** was Charield |
| FK  | Cus_id          | Int                           |                        |
| FK  | Ord_id          | Int                           |                        |
| FK  | Add_id          | Int                           | **[FIXED]** was Charfield |
| FK  | Driver_emp_id   | Int null                      | **[NEW]** driver/courier employee |
|     | Updated_at      | DateTimeField                 | **[NEW]** audit        |
|     | Created_by      | Int                           | **[NEW]** audit        |

### 3.12 tblDel_detail
| Key | Field         | Type                          | Notes                  |
|-----|---------------|-------------------------------|------------------------|
| PK  | Id            | Int                           |                        |
|     | Quantity      | Int not null                   |                        |
|     | Unit_price    | DecimalField(10,2)            | **[FIXED]** was Int    |
|     | Discount      | DecimalField(5,2) default 0    | **[FIXED]** was untyped |
|     | Tax_amount    | DecimalField(10,2)            | **[NEW]**              |
|     | Amount        | DecimalField(12,2)            | **[FIXED]** was untyped |
| FK  | Product_id    | Int                           |                        |
| FK  | Del_id        | Int                           |                        |
| FK  | Ord_detail_id | Int                           | **[FIXED]** was Ord_detailid |
| FK  | Emp_id        | Int                           |                        |
| FK  | Tax_rate_id   | Int null                      | **[NEW]**              |

### 3.13 tblInvoice
| Key | Field         | Type                          | Notes                  |
|-----|---------------|-------------------------------|------------------------|
| PK  | Id            | Int                           |                        |
|     | Inv_number    | Charfield unique not null      | **[NEW]** e.g. INV-2026-0001 |
|     | Date          | DateField not null             |                        |
|     | Due_date      | DateField                     | **[NEW]** based on payment terms |
|     | Status        | Charfield not null             | **[FIXED]** was Charfied — Draft/Sent/Paid/Partial/Overdue/Cancelled |
|     | Amount        | DecimalField(12,2)            | **[FIXED]** was Int    |
|     | Vat_amount    | DecimalField(12,2)            | **[NEW]**              |
|     | Total         | DecimalField(12,2)            | **[NEW]** Amount + VAT |
|     | Paid_amount   | DecimalField(12,2) default 0  | **[NEW]**              |
|     | Balance       | DecimalField(12,2)            | **[NEW]** Total - Paid |
|     | Payment_terms | Int                           | **[NEW]** days         |
|     | Notes         | TextField                     |                        |
| FK  | Cus_id        | Int                           |                        |
| FK  | Del_id        | Int                           |                        |
| FK  | Emp_id        | Int                           | **[NEW]** responsible employee |
|     | Created_at    | DateTimeField default now()   | **[NEW]** audit        |
|     | Updated_at    | DateTimeField                 | **[NEW]** audit        |
|     | Created_by    | Int                           | **[NEW]** audit        |

### 3.14 tblInv_detail
| Key | Field          | Type                          | Notes                  |
|-----|----------------|-------------------------------|------------------------|
| PK  | Id             | Int                           |                        |
|     | Quantity       | Int not null                   |                        |
|     | Unit_price     | DecimalField(10,2) not null    | **[FIXED]** was Int    |
|     | Discount       | DecimalField(5,2) default 0    | **[FIXED]** was Int    |
|     | Tax_amount     | DecimalField(10,2)            | **[NEW]**              |
|     | Amount         | DecimalField(12,2)            | **[FIXED]** was untyped |
| FK  | Inv_id         | Int                           |                        |
| FK  | Product_id     | Int                           |                        |
| FK  | Del_detail_id  | Int                           | **[FIXED]** was Del_detailid, was untyped |
| FK  | Emp_id         | Int                           |                        |
| FK  | Tax_rate_id    | Int null                      | **[NEW]**              |

---

## 3B. New Tables (Added to Complete the Stock & Accounting Process)

### 3.15 tblSupplier
| Key | Field            | Type                          | Notes                  |
|-----|------------------|-------------------------------|------------------------|
| PK  | Id               | Int                           |                        |
|     | Name             | Charfield not null             |                        |
|     | Contact_person   | Charfield                     |                        |
|     | Type             | Charfield                     | Individual / Company   |
|     | Reg_number       | Charfield                     |                        |
|     | Vat_number       | Charfield                     |                        |
|     | Tax_number       | Charfield                     |                        |
|     | Phone_number1    | Charfield                     |                        |
|     | Phone_number2    | Charfield                     |                        |
|     | Email            | EmailField                    |                        |
|     | Payment_terms    | Int default 30                | days                   |
|     | Notes            | TextField                     |                        |
|     | Is_active        | BooleanField default true     |                        |
|     | Created_at       | DateTimeField default now()   | audit                  |
|     | Updated_at       | DateTimeField                 | audit                  |
|     | Created_by       | Int                           | audit                  |

### 3.16 tblWarehouse
| Key | Field         | Type                          | Notes                  |
|-----|---------------|-------------------------------|------------------------|
| PK  | Id            | Int                           |                        |
|     | Name          | Charfield not null             | e.g. "Main Warehouse" |
|     | Code          | Charfield unique               | short code e.g. WH01  |
|     | Address_line1 | Charfield                     |                        |
|     | Address_line2 | Charfield                     |                        |
|     | City          | Charfield                     |                        |
|     | Province      | Charfield                     |                        |
|     | Postal_code   | Charfield                     |                        |
|     | Is_active     | BooleanField default true     |                        |
|     | Created_at    | DateTimeField default now()   | audit                  |
|     | Updated_at    | DateTimeField                 | audit                  |

### 3.17 tblStock
| Key | Field              | Type                          | Notes                  |
|-----|--------------------|-------------------------------|------------------------|
| PK  | Id                 | Int                           |                        |
|     | Quantity_on_hand   | Int not null default 0        | current available qty  |
|     | Quantity_reserved  | Int default 0                 | allocated to orders not yet delivered |
|     | Quantity_available | Int                           | computed: on_hand - reserved |
|     | Reorder_level      | Int default 0                 | alert threshold        |
|     | Reorder_quantity   | Int default 0                 | suggested reorder qty  |
|     | Bin_location       | Charfield                     | shelf/bin reference    |
| FK  | Product_id         | Int unique                    | one stock record per product per warehouse |
| FK  | Warehouse_id       | Int                           |                        |
|     | Updated_at         | DateTimeField                 | audit                  |

### 3.18 tblStock_Movement
| Key | Field          | Type                          | Notes                  |
|-----|----------------|-------------------------------|------------------------|
| PK  | Id             | Int                           |                        |
|     | Movement_type  | Charfield not null             | RECEIPT / DISPATCH / ADJUSTMENT / RETURN / TRANSFER / PRODUCTION_IN / PRODUCTION_OUT / INTERNAL_ISSUE |
|     | Quantity       | Int not null                   | positive = in, negative = out |
|     | Reference_type | Charfield                     | e.g. "GRN", "Delivery", "Return", "Production_Order", "Requisition", "Manual" |
|     | Reference_id   | Int                           | ID of the related document |
|     | Notes          | TextField                     |                        |
|     | Movement_date  | DateTimeField default now()   |                        |
| FK  | Product_id     | Int                           |                        |
| FK  | Warehouse_id   | Int                           |                        |
| FK  | Emp_id         | Int                           | who performed it       |

### 3.19 tblPurchase_Order
| Key | Field                  | Type                          | Notes                  |
|-----|------------------------|-------------------------------|------------------------|
| PK  | Id                     | Int                           |                        |
|     | PO_number              | Charfield unique not null      | e.g. PO-2026-0001     |
|     | Date                   | DateField not null             |                        |
|     | Expected_delivery_date | DateField                     |                        |
|     | Amount                 | DecimalField(12,2)            |                        |
|     | Vat_amount             | DecimalField(12,2)            |                        |
|     | Total                  | DecimalField(12,2)            |                        |
|     | Status                 | Charfield not null             | Draft/Sent/Partial/Received/Cancelled |
|     | Notes                  | TextField                     |                        |
| FK  | Sup_id                 | Int                           |                        |
| FK  | Emp_id                 | Int                           | who raised it          |
| FK  | Warehouse_id           | Int                           | destination warehouse  |
|     | Created_at             | DateTimeField default now()   | audit                  |
|     | Updated_at             | DateTimeField                 | audit                  |
|     | Created_by             | Int                           | audit                  |

### 3.20 tblPurchase_Order_Detail
| Key | Field       | Type                          | Notes                  |
|-----|-------------|-------------------------------|------------------------|
| PK  | Id          | Int                           |                        |
|     | Quantity    | Int not null                   |                        |
|     | Unit_cost   | DecimalField(10,2) not null    |                        |
|     | Discount    | DecimalField(5,2) default 0    |                        |
|     | Tax_amount  | DecimalField(10,2)            |                        |
|     | Amount      | DecimalField(12,2)            |                        |
|     | Qty_received| Int default 0                 |                        |
|     | Qty_outstanding | Int                       | computed: Quantity - Qty_received |
| FK  | PO_id       | Int                           |                        |
| FK  | Product_id  | Int                           |                        |
| FK  | Tax_rate_id | Int null                      |                        |

### 3.21 tblGoods_Received_Note
| Key | Field         | Type                          | Notes                  |
|-----|---------------|-------------------------------|------------------------|
| PK  | Id            | Int                           |                        |
|     | GRN_number    | Charfield unique not null      | e.g. GRN-2026-0001    |
|     | Received_date | DateField not null             |                        |
|     | Status        | Charfield not null             | Pending/Inspected/Accepted/Rejected |
|     | Notes         | TextField                     |                        |
| FK  | PO_id         | Int                           | which purchase order   |
| FK  | Sup_id        | Int                           |                        |
| FK  | Warehouse_id  | Int                           |                        |
| FK  | Emp_id        | Int                           | who received it        |
|     | Created_at    | DateTimeField default now()   | audit                  |
|     | Updated_at    | DateTimeField                 | audit                  |

### 3.22 tblGRN_Detail
| Key | Field            | Type                          | Notes                  |
|-----|------------------|-------------------------------|------------------------|
| PK  | Id               | Int                           |                        |
|     | Quantity_received| Int not null                   |                        |
|     | Quantity_rejected| Int default 0                 | damaged / wrong items  |
|     | Unit_cost        | DecimalField(10,2)            |                        |
| FK  | GRN_id           | Int                           |                        |
| FK  | Product_id       | Int                           |                        |
| FK  | PO_detail_id     | Int                           | links back to PO line  |

### 3.23 tblTax_Rate
| Key | Field          | Type                          | Notes                  |
|-----|----------------|-------------------------------|------------------------|
| PK  | Id             | Int                           |                        |
|     | Tax_code       | Charfield unique not null      | e.g. "VAT15", "ZERO"  |
|     | Description    | Charfield                     | e.g. "Standard VAT 15%" |
|     | Rate           | DecimalField(5,2) not null     | e.g. 15.00 for 15%    |
|     | Effective_from | DateField not null             |                        |
|     | Effective_to   | DateField null                 |                        |
|     | Is_active      | BooleanField default true     |                        |
|     | Created_at     | DateTimeField default now()   | audit                  |

### 3.24 tblPayment
| Key | Field           | Type                          | Notes                  |
|-----|-----------------|-------------------------------|------------------------|
| PK  | Id              | Int                           |                        |
|     | Payment_number  | Charfield unique not null      | e.g. PAY-2026-0001    |
|     | Payment_date    | DateField not null             |                        |
|     | Amount          | DecimalField(12,2) not null    |                        |
|     | Payment_method  | Charfield not null             | EFT/Cash/Card/Cheque  |
|     | Reference       | Charfield                     | bank reference / cheque no |
|     | Status          | Charfield not null             | Pending/Confirmed/Reversed |
|     | Notes           | TextField                     |                        |
| FK  | Inv_id          | Int                           | which invoice          |
| FK  | Cus_id          | Int                           |                        |
| FK  | Emp_id          | Int                           | who captured it        |
|     | Created_at      | DateTimeField default now()   | audit                  |
|     | Updated_at      | DateTimeField                 | audit                  |

### 3.25 tblCredit_Note
| Key | Field          | Type                          | Notes                  |
|-----|----------------|-------------------------------|------------------------|
| PK  | Id             | Int                           |                        |
|     | CN_number      | Charfield unique not null      | e.g. CN-2026-0001     |
|     | Date           | DateField not null             |                        |
|     | Amount         | DecimalField(12,2) not null    |                        |
|     | Reason         | TextField                     |                        |
|     | Status         | Charfield not null             | Draft/Issued/Applied   |
| FK  | Inv_id         | Int                           | original invoice       |
| FK  | Cus_id         | Int                           |                        |
| FK  | Return_id      | Int null                      | if linked to a return  |
| FK  | Emp_id         | Int                           |                        |
|     | Created_at     | DateTimeField default now()   | audit                  |
|     | Updated_at     | DateTimeField                 | audit                  |

### 3.26 tblReturn
| Key | Field        | Type                          | Notes                  |
|-----|--------------|-------------------------------|------------------------|
| PK  | Id           | Int                           |                        |
|     | Ret_number   | Charfield unique not null      | e.g. RET-2026-0001    |
|     | Return_date  | DateField not null             |                        |
|     | Reason       | TextField                     |                        |
|     | Status       | Charfield not null             | Pending/Inspected/Accepted/Rejected |
| FK  | Cus_id       | Int                           |                        |
| FK  | Inv_id       | Int null                      | original invoice       |
| FK  | Del_id       | Int null                      | original delivery      |
| FK  | Emp_id       | Int                           |                        |
|     | Created_at   | DateTimeField default now()   | audit                  |
|     | Updated_at   | DateTimeField                 | audit                  |

### 3.27 tblReturn_Detail
| Key | Field         | Type                          | Notes                  |
|-----|---------------|-------------------------------|------------------------|
| PK  | Id            | Int                           |                        |
|     | Quantity      | Int not null                   |                        |
|     | Unit_price    | DecimalField(10,2)            |                        |
|     | Amount        | DecimalField(12,2)            |                        |
|     | Reason        | TextField                     | per-line reason        |
| FK  | Return_id     | Int                           |                        |
| FK  | Product_id    | Int                           |                        |
| FK  | Inv_detail_id | Int null                      | original invoice line  |

### 3.28 tblDocument_Sequence
| Key | Field          | Type                          | Notes                  |
|-----|----------------|-------------------------------|------------------------|
| PK  | Id             | Int                           |                        |
|     | Document_type  | Charfield unique not null      | QUO/ORD/DEL/INV/PO/GRN/PAY/CN/RET/PRD/REQ |
|     | Prefix         | Charfield not null             | e.g. "QUO", "INV"     |
|     | Current_number | Int not null default 0        | last used number       |
|     | Year           | Int not null                   | financial year         |
|     | Format         | Charfield                     | e.g. "{PREFIX}-{YEAR}-{NUM:04d}" |

---

## 3C. Production & Internal Use Tables (New — Product Inheritance Support)

### 3.29 tblBill_of_Materials (BOM)

> Defines the **recipe** for a production item: which component products (raw materials) are needed and in what quantities.

| Key | Field                  | Type                          | Notes                  |
|-----|------------------------|-------------------------------|------------------------|
| PK  | Id                     | Int                           |                        |
| FK  | Production_product_id  | Int not null                   | the production item being made (FK → tblProduct where Product_type = PRODUCTION) |
| FK  | Component_product_id   | Int not null                   | raw material / ingredient (FK → tblProduct) |
|     | Quantity_required      | DecimalField(10,3) not null    | qty of component per unit/batch produced |
|     | Unit_of_measure        | Charfield                     | override if different from component's UOM |
|     | Waste_factor_pct       | DecimalField(5,2) default 0    | expected waste % (e.g. 5.00 for 5%) |
|     | Is_active              | BooleanField default true     |                        |
|     | Notes                  | TextField                     | substitution notes etc. |
|     | Created_at             | DateTimeField default now()   | audit                  |
|     | Updated_at             | DateTimeField                 | audit                  |

### 3.30 tblProduction_Order

> A **work order** to produce a batch of a production item. Completing it triggers stock OUT (raw materials consumed via BOM) and stock IN (finished goods produced).

| Key | Field              | Type                          | Notes                  |
|-----|--------------------|-------------------------------|------------------------|
| PK  | Id                 | Int                           |                        |
|     | Prod_order_number  | Charfield unique not null      | e.g. PRD-2026-0001    |
|     | Date               | DateField not null             |                        |
|     | Planned_start_date | DateField                     |                        |
|     | Planned_end_date   | DateField                     |                        |
|     | Actual_start_date  | DateField null                 |                        |
|     | Actual_end_date    | DateField null                 |                        |
|     | Quantity_to_produce| Int not null                   |                        |
|     | Quantity_produced  | Int default 0                 |                        |
|     | Status             | Charfield not null             | Draft/Planned/In Progress/Completed/Cancelled |
|     | Notes              | TextField                     |                        |
| FK  | Product_id         | Int not null                   | the production item (FK → tblProduct, PRODUCTION type) |
| FK  | Warehouse_id       | Int                           | where finished goods go |
| FK  | Emp_id             | Int                           | who manages the production |
|     | Created_at         | DateTimeField default now()   | audit                  |
|     | Updated_at         | DateTimeField                 | audit                  |
|     | Created_by         | Int                           | audit                  |

### 3.31 tblProduction_Order_Detail

> Auto-populated from BOM — line items showing **raw materials consumed** for a production order.

| Key | Field                | Type                          | Notes                  |
|-----|----------------------|-------------------------------|------------------------|
| PK  | Id                   | Int                           |                        |
| FK  | Prod_order_id        | Int not null                   | FK → tblProduction_Order |
| FK  | Component_product_id | Int not null                   | FK → tblProduct (raw material) |
| FK  | BOM_id               | Int null                      | FK → tblBill_of_Materials (source recipe line) |
|     | Quantity_required    | DecimalField(10,3) not null    | based on BOM × qty to produce |
|     | Quantity_used        | DecimalField(10,3) default 0   | actual qty consumed    |
|     | Waste_quantity       | DecimalField(10,3) default 0   | actual waste           |
|     | Unit_cost            | DecimalField(10,2)            | cost at time of production |
|     | Amount               | DecimalField(12,2)            | Quantity_used × Unit_cost |
|     | Notes                | TextField                     |                        |

### 3.32 tblInternal_Requisition

> A request to **consume internal-use items** (cleaning materials, office supplies, maintenance parts, etc.).

| Key | Field           | Type                          | Notes                  |
|-----|-----------------|-------------------------------|------------------------|
| PK  | Id              | Int                           |                        |
|     | Req_number      | Charfield unique not null      | e.g. REQ-2026-0001    |
|     | Date            | DateField not null             |                        |
|     | Department      | Charfield                     | requesting department  |
|     | Status          | Charfield not null             | Pending/Approved/Issued/Rejected |
|     | Notes           | TextField                     |                        |
| FK  | Requested_by    | Int not null                   | FK → tblEmployee       |
| FK  | Approved_by     | Int null                      | FK → tblEmployee (null until approved) |
| FK  | Warehouse_id    | Int                           | which warehouse to issue from |
|     | Created_at      | DateTimeField default now()   | audit                  |
|     | Updated_at      | DateTimeField                 | audit                  |

### 3.33 tblInternal_Requisition_Detail

> Line items for an internal requisition — what internal products are being requested and issued.

| Key | Field              | Type                          | Notes                  |
|-----|--------------------|-------------------------------|------------------------|
| PK  | Id                 | Int                           |                        |
| FK  | Requisition_id     | Int not null                   | FK → tblInternal_Requisition |
| FK  | Product_id         | Int not null                   | FK → tblProduct (INTERNAL type) |
|     | Quantity_requested | Int not null                   |                        |
|     | Quantity_issued    | Int default 0                 | actual qty issued from stock |
|     | Notes              | TextField                     |                        |

---

## 4. Relationships (Updated — includes new tables)

### 4.1 Original Relationships (from diagram)

| From            | To              | Cardinality | Meaning                                      |
|-----------------|-----------------|-------------|----------------------------------------------|
| tblCustomer     | tblQuotation    | 1 → Many    | A customer can have many quotations           |
| tblCustomer     | tblOrder        | 1 → Many    | A customer can have many orders               |
| tblCustomer     | tblInvoice      | 1 → Many    | A customer can have many invoices             |
| tblCustomer     | tblAddress      | 1 → Many    | A customer can have many addresses            |
| tblQuotation    | tblQuo_detail   | 1 → Many    | A quotation has many line items               |
| tblOrder        | tblOrd_detail   | 1 → Many    | An order has many line items                  |
| tblDelivery     | tblDel_detail   | 1 → Many    | A delivery has many line items                |
| tblInvoice      | tblInv_detail   | 1 → Many    | An invoice has many line items                |
| tblProduct      | tblQuo_detail   | 1 → Many    | A product appears in many quotation lines     |
| tblProduct      | tblOrd_detail   | 1 → Many    | A product appears in many order lines         |
| tblProduct      | tblDel_detail   | 1 → Many    | A product appears in many delivery lines      |
| tblProduct      | tblInv_detail   | 1 → Many    | A product appears in many invoice lines       |
| tblOrd_detail   | tblDel_detail   | 1 → Many    | An order line can be partially delivered       |
| tblDel_detail   | tblInv_detail   | 1 → Many    | A delivery line feeds into invoice lines       |
| tblEmployee     | tblQuotation    | 1 → Many    | Employee creates quotations                   |
| tblEmployee     | tblOrder        | 1 → Many    | Employee processes orders                     |
| tblEmployee     | tblInvoice      | 1 → Many    | Employee handles invoicing                    |
| tblEmployee     | tblEmp_Position | 1 → Many    | Employee has position history                 |
| tblEmployee     | tblEmp_Salary   | 1 → Many    | Employee has salary history                   |

### 4.2 New Relationships (from added tables)

| From                    | To                       | Cardinality | Meaning                                          |
|-------------------------|--------------------------|-------------|--------------------------------------------------|
| tblSupplier             | tblAddress               | 1 → Many    | A supplier can have many addresses               |
| tblSupplier             | tblPurchase_Order        | 1 → Many    | A supplier receives many purchase orders         |
| tblPurchase_Order       | tblPurchase_Order_Detail | 1 → Many    | A PO has many line items                         |
| tblProduct              | tblPurchase_Order_Detail | 1 → Many    | A product appears in many PO lines               |
| tblProduct              | tblStock                 | 1 → Many    | A product has stock records (per warehouse)       |
| tblProduct              | tblStock_Movement        | 1 → Many    | A product has many stock movements               |
| tblProduct              | tblGRN_Detail            | 1 → Many    | A product appears in many GRN lines              |
| tblProduct              | tblReturn_Detail         | 1 → Many    | A product appears in many return lines           |
| tblWarehouse            | tblStock                 | 1 → Many    | A warehouse holds many stock records             |
| tblWarehouse            | tblStock_Movement        | 1 → Many    | A warehouse has many stock movements             |
| tblWarehouse            | tblPurchase_Order        | 1 → Many    | A warehouse is destination for many POs          |
| tblWarehouse            | tblGoods_Received_Note   | 1 → Many    | A warehouse receives many GRNs                   |
| tblPurchase_Order       | tblGoods_Received_Note   | 1 → Many    | A PO can have many GRNs (partial receiving)      |
| tblGoods_Received_Note  | tblGRN_Detail            | 1 → Many    | A GRN has many line items                        |
| tblPurchase_Order_Detail| tblGRN_Detail            | 1 → Many    | A PO line can be received across multiple GRNs   |
| tblTax_Rate             | tblQuo_detail            | 1 → Many    | A tax rate applies to many quotation lines       |
| tblTax_Rate             | tblOrd_detail            | 1 → Many    | A tax rate applies to many order lines           |
| tblTax_Rate             | tblDel_detail            | 1 → Many    | A tax rate applies to many delivery lines        |
| tblTax_Rate             | tblInv_detail            | 1 → Many    | A tax rate applies to many invoice lines         |
| tblTax_Rate             | tblPurchase_Order_Detail | 1 → Many    | A tax rate applies to many PO lines              |
| tblInvoice              | tblPayment               | 1 → Many    | An invoice can have many payments                |
| tblCustomer             | tblPayment               | 1 → Many    | A customer makes many payments                   |
| tblInvoice              | tblCredit_Note           | 1 → Many    | An invoice can have many credit notes            |
| tblCustomer             | tblReturn                | 1 → Many    | A customer can make many returns                 |
| tblReturn               | tblReturn_Detail         | 1 → Many    | A return has many line items                     |
| tblReturn               | tblCredit_Note           | 1 → Many    | A return can generate a credit note              |
| tblInv_detail           | tblReturn_Detail         | 1 → Many    | An invoice line can be returned                  |
| tblEmployee             | tblDelivery              | 1 → Many    | An employee (driver) handles many deliveries     |
| tblEmployee             | tblStock_Movement        | 1 → Many    | An employee performs many stock movements         |
| tblEmployee             | tblPurchase_Order        | 1 → Many    | An employee raises many purchase orders          |
| tblEmployee             | tblGoods_Received_Note   | 1 → Many    | An employee receives many GRNs                   |
| tblEmployee             | tblPayment               | 1 → Many    | An employee captures many payments               |
| tblEmployee             | tblCredit_Note           | 1 → Many    | An employee issues many credit notes             |
| tblEmployee             | tblReturn                | 1 → Many    | An employee processes many returns               |

### 4.3 Product Inheritance Relationships

| From                    | To                       | Cardinality | Meaning                                          |
|-------------------------|--------------------------|-------------|--------------------------------------------------|
| tblProduct              | tblItem_Sales            | 1 → 1       | A SALES product has one sales extension record   |
| tblProduct              | tblItem_Production       | 1 → 1       | A PRODUCTION product has one production extension |
| tblProduct              | tblItem_Internal         | 1 → 1       | An INTERNAL product has one internal extension    |

### 4.4 Production & Internal Relationships

| From                           | To                             | Cardinality | Meaning                                          |
|--------------------------------|--------------------------------|-------------|--------------------------------------------------|
| tblProduct (PRODUCTION)        | tblBill_of_Materials           | 1 → Many    | A production item has many BOM component lines   |
| tblProduct (component)         | tblBill_of_Materials           | 1 → Many    | A product can be a component in many BOMs        |
| tblProduct (PRODUCTION)        | tblProduction_Order            | 1 → Many    | A production item has many production orders     |
| tblProduction_Order            | tblProduction_Order_Detail     | 1 → Many    | A production order has many material lines       |
| tblBill_of_Materials           | tblProduction_Order_Detail     | 1 → Many    | A BOM line can feed many production order details |
| tblProduct (component)         | tblProduction_Order_Detail     | 1 → Many    | A component appears in many production orders    |
| tblWarehouse                   | tblProduction_Order            | 1 → Many    | A warehouse is destination for many production orders |
| tblEmployee                    | tblProduction_Order            | 1 → Many    | An employee manages many production orders       |
| tblProduct (INTERNAL)          | tblInternal_Requisition_Detail | 1 → Many    | An internal item appears in many requisitions    |
| tblInternal_Requisition        | tblInternal_Requisition_Detail | 1 → Many    | A requisition has many line items                |
| tblEmployee (requested_by)     | tblInternal_Requisition        | 1 → Many    | An employee can request many requisitions        |
| tblEmployee (approved_by)      | tblInternal_Requisition        | 1 → Many    | An employee can approve many requisitions        |
| tblWarehouse                   | tblInternal_Requisition        | 1 → Many    | A warehouse supplies many requisitions           |

---

## 5. What the System is Trying to Do

The system models a **B2B or B2C operation** with full stock lifecycle management across **three product categories**:

### Product Inheritance
1. **tblProduct** is the **base/parent** table holding all shared fields (Name, SKU, Description, Cost_price, Category, Unit_of_measure). A `Product_type` discriminator (`SALES` / `PRODUCTION` / `INTERNAL`) determines its category.
2. Each product has a **1:1 child record** in the appropriate extension table:
   - **tblItem_Sales** — selling price, discount, margin targets (for items we sell to customers)
   - **tblItem_Production** — yield, batch size, production time, instructions (for items we manufacture)
   - **tblItem_Internal** — department, budget code, consumption type (for cleaning materials, office supplies, etc.)

### Purchasing (All Product Types)
3. **Suppliers** provide stock — the business raises **Purchase Orders**, receives goods via **Goods Received Notes (GRN)**, and stock levels are updated. This applies to **all 3 product types** (we buy raw materials, finished goods for resale, and internal consumables).

### Stock Management (All Product Types)
4. **Stock** is tracked per product per warehouse in **tblStock**, with quantity on hand, reserved, available, and reorder thresholds. Every movement is logged in **tblStock_Movement** with types: `RECEIPT`, `DISPATCH`, `ADJUSTMENT`, `RETURN`, `TRANSFER`, `PRODUCTION_IN`, `PRODUCTION_OUT`, `INTERNAL_ISSUE`.

### Sales Flow (SALES items only)
5. A **Customer** requests a **Quotation** (with line-item detail per sales product, including tax).
6. Upon acceptance, the quotation converts to an **Order** (linked back to the quote via `Quo_id`). Stock is **reserved**.
7. The order is fulfilled via one or more **Deliveries**. Stock is **dispatched** (stock OUT).
8. After delivery, an **Invoice** is generated with VAT, totals, due date, and balance tracking.
9. **Payments** are recorded against invoices.
10. **Returns** handle goods coming back, crediting stock back into inventory and generating **Credit Notes**.

### Production Flow (PRODUCTION items only)
11. A **Bill of Materials (BOM)** defines the recipe: which component products (raw materials) are needed to produce one batch of a production item.
12. A **Production Order** is created to manufacture a batch. When completed: raw materials are consumed (stock OUT via `PRODUCTION_OUT`) and finished goods are added (stock IN via `PRODUCTION_IN`).

### Internal Use Flow (INTERNAL items only)
13. An **Internal Requisition** is raised by a department to consume internal items (e.g. cleaning supplies). After approval, stock is issued (`INTERNAL_ISSUE` — stock OUT).

### Supporting
14. **Tax rates** are maintained centrally and applied per line item across all transaction types.
15. **Employees** are tracked with position and salary history, and are linked to all document types.
16. **Addresses** are normalised for customers and suppliers.
17. **Document numbering** is managed via **tblDocument_Sequence** for all document types including production orders and requisitions.

---

## 6. Change Log — What Was Fixed & Added

All items below have been **applied** to the table definitions in Sections 3 and 3B above.

### 6.1 Data Type Corrections (Applied)
| Field(s)                          | Was          | Now                    |
|-----------------------------------|--------------|------------------------|
| Price, Cost_price, Unit_price     | Int          | DecimalField(10,2)     |
| Discount                          | Int          | DecimalField(5,2)      |
| Amount, Total, Credit_limit       | Int / —      | DecimalField(12,2)     |
| Salary                            | BigInt       | DecimalField(12,2)     |
| Active (all tables)               | Charfield    | BooleanField           |
| Phone_number1, Phone_number2      | Int          | Charfield              |
| Id_number, Reg_number, Vat_number, Tax_number | Int | Charfield         |
| Address_email                     | "Type"       | EmailField             |
| City, Province, Country (tblAddress) | Int       | Charfield              |
| Cus_id (tblAddress)               | Charfield    | Int (FK)               |
| Add_id (tblDelivery)              | Charfield    | Int (FK)               |

### 6.2 Typos Fixed (Applied)
| Original              | Corrected         | Table         |
|-----------------------|-------------------|---------------|
| emplyoment_date       | Employment_date   | tblEmployee   |
| tblnvoice             | tblInvoice        | tblInvoice    |
| Charield (Notes type) | TextField         | tblDelivery   |
| Charfied (Status type)| Charfield         | tblInvoice    |
| Ord_detailid          | Ord_detail_id     | tblDel_detail |
| Del_detailid          | Del_detail_id     | tblInv_detail |

### 6.3 Missing Fields Added to Existing Tables (Applied)
| Table          | Fields Added                                                                |
|----------------|----------------------------------------------------------------------------|
| tblProduct     | SKU, Description, Category, Unit_of_measure, Cost_price, Is_active, Created_date, Updated_at, Created_by |
| tblCustomer    | Surname, Contact_person, Payment_terms, Is_active, Created_date, Updated_at, Created_by |
| tblEmployee    | Phone_number, Email, Updated_at, Created_by                                |
| tblEmp_Position| Created_at, Updated_at                                                      |
| tblEmp_Salary  | Created_at, Updated_at                                                      |
| tblAddress     | Address_type, Postal_code, Sup_id (FK), Created_at, Updated_at            |
| tblQuotation   | Quo_number, Expiry_date, Vat_amount, Total, Created_at, Updated_at, Created_by |
| tblQuo_detail  | Tax_amount, Tax_rate_id (FK)                                               |
| tblOrder       | Ord_number, Expected_delivery_date, Vat_amount, Total, Created_at, Updated_at, Created_by |
| tblOrd_detail  | Tax_amount, Tax_rate_id (FK)                                               |
| tblDelivery    | Del_number, Delivery_method, Tracking_number, Driver_emp_id (FK), Updated_at, Created_by |
| tblDel_detail  | Tax_amount, Tax_rate_id (FK)                                               |
| tblInvoice     | Inv_number, Due_date, Vat_amount, Total, Paid_amount, Balance, Payment_terms, Emp_id (FK), Created_at, Updated_at, Created_by |
| tblInv_detail  | Tax_amount, Tax_rate_id (FK)                                               |

### 6.4 New Tables Added (Section 3B — Stock & Accounting)
| Table                    | Purpose                                                  |
|--------------------------|----------------------------------------------------------|
| tblSupplier (3.15)       | Supplier master data                                     |
| tblWarehouse (3.16)      | Warehouse / store locations                              |
| tblStock (3.17)          | Current inventory levels per product per warehouse       |
| tblStock_Movement (3.18) | Audit ledger for all stock ins/outs/adjustments          |
| tblPurchase_Order (3.19) | Orders placed with suppliers                             |
| tblPurchase_Order_Detail (3.20) | Line items for purchase orders                    |
| tblGoods_Received_Note (3.21)   | Recording stock received from suppliers           |
| tblGRN_Detail (3.22)    | Line items for goods received notes                      |
| tblTax_Rate (3.23)      | VAT / tax rate lookup table                              |
| tblPayment (3.24)       | Payments received against invoices                       |
| tblCredit_Note (3.25)   | Credit notes for returns / corrections                   |
| tblReturn (3.26)        | Customer returns header                                  |
| tblReturn_Detail (3.27) | Customer returns line items                              |
| tblDocument_Sequence (3.28) | Auto-incrementing document number generator           |

### 6.5 Product Inheritance & New Category Tables (Section 3.1a-c, 3C)
| Change / Table                       | Purpose                                                  |
|--------------------------------------|----------------------------------------------------------|
| tblProduct modified                  | Added `Product_type` discriminator; moved `Price`/`Discount` to tblItem_Sales |
| tblItem_Sales (3.1a)                | Sales extension: selling price, discount, margin, quotability |
| tblItem_Production (3.1b)           | Production extension: yield, batch size, time, instructions |
| tblItem_Internal (3.1c)             | Internal use extension: department, budget, consumption type |
| tblBill_of_Materials (3.29)         | BOM recipe for production items                          |
| tblProduction_Order (3.30)          | Work orders to produce batches                           |
| tblProduction_Order_Detail (3.31)   | Materials consumed per production order                  |
| tblInternal_Requisition (3.32)      | Requests to consume internal items                       |
| tblInternal_Requisition_Detail (3.33)| Line items for internal requisitions                    |
| tblStock_Movement updated           | Added movement types: PRODUCTION_IN, PRODUCTION_OUT, INTERNAL_ISSUE |
| tblDocument_Sequence updated        | Added document types: PRD, REQ                           |

### 6.6 Future Considerations (Not Yet Added)
These may be needed as the system matures but are not critical for the initial build:

- **tblDebit_Note** — For additional charges to customers.
- **tblAccount_Ledger** — General ledger entries for double-entry bookkeeping (if this becomes a full accounting system beyond stock management).
- **tblProduct_Supplier** — Many-to-many link between products and suppliers (which supplier provides which product, at what cost).
- **tblUser / tblRole** — Authentication and authorisation tables (the `Created_by` fields currently reference an unspecified user entity).
- **tblAudit_Log** — A system-wide audit trail capturing who changed what and when.
- **tblCategory** — Normalised product category table (currently `Category` is a free-text Charfield on tblProduct).

---

## 7. Reports & Dashboards

### 7.1 Report Infrastructure Tables

#### 3.34 tblReport_Template

> Stores saved/custom report definitions that users can configure and reuse.

| Key | Field           | Type                          | Notes                  |
|-----|-----------------|-------------------------------|------------------------|
| PK  | Id              | Int                           |                        |
|     | Name            | Charfield not null             | e.g. "Monthly Sales Summary" |
|     | Description     | TextField                     |                        |
|     | Report_category | Charfield not null             | Stock / Sales / Purchasing / Financial / Production / Internal / HR |
|     | Report_code     | Charfield unique not null      | machine identifier e.g. "RPT_STOCK_ON_HAND" |
|     | Query_definition| TextField                     | SQL view name or query template |
|     | Default_filters | TextField                     | JSON — default date range, warehouse, product type, etc. |
|     | Output_format   | Charfield default 'TABLE'      | TABLE / CHART / PDF / CSV / EXCEL |
|     | Is_system       | BooleanField default false    | true = built-in, false = user-created |
|     | Is_active       | BooleanField default true     |                        |
|     | Sort_order      | Int default 0                 | display order in menus |
| FK  | Created_by      | Int                           | FK → tblEmployee       |
|     | Created_at      | DateTimeField default now()   | audit                  |
|     | Updated_at      | DateTimeField                 | audit                  |

#### 3.35 tblReport_Schedule

> Allows reports to be scheduled for automatic generation and delivery (e.g. daily stock report emailed to manager).

| Key | Field           | Type                          | Notes                  |
|-----|-----------------|-------------------------------|------------------------|
| PK  | Id              | Int                           |                        |
| FK  | Report_id       | Int not null                   | FK → tblReport_Template |
|     | Schedule_type   | Charfield not null             | Daily / Weekly / Monthly / Quarterly / Yearly |
|     | Day_of_week     | Int null                      | 1=Mon..7=Sun (for Weekly) |
|     | Day_of_month    | Int null                      | 1-31 (for Monthly)    |
|     | Time_of_day     | TimeField not null             | when to generate       |
|     | Filters         | TextField                     | JSON — override filters for this schedule |
|     | Output_format   | Charfield default 'PDF'        | PDF / CSV / EXCEL      |
|     | Delivery_method | Charfield not null             | Email / Dashboard / File_Store |
|     | Recipients      | TextField                     | comma-separated emails or employee IDs |
|     | Is_active       | BooleanField default true     |                        |
|     | Last_run_at     | DateTimeField null             |                        |
|     | Next_run_at     | DateTimeField null             |                        |
| FK  | Created_by      | Int                           | FK → tblEmployee       |
|     | Created_at      | DateTimeField default now()   | audit                  |
|     | Updated_at      | DateTimeField                 | audit                  |

#### 3.36 tblDashboard_Widget

> Defines individual dashboard widgets/cards that display KPIs, charts, or summary data.

| Key | Field           | Type                          | Notes                  |
|-----|-----------------|-------------------------------|------------------------|
| PK  | Id              | Int                           |                        |
|     | Name            | Charfield not null             | e.g. "Total Sales This Month" |
|     | Widget_type     | Charfield not null             | KPI_CARD / BAR_CHART / LINE_CHART / PIE_CHART / TABLE / GAUGE |
|     | Data_source     | Charfield not null             | Report_code or SQL view name |
|     | Filters         | TextField                     | JSON — default filters |
|     | Refresh_interval| Int default 300               | seconds between auto-refresh (0 = manual) |
|     | Size            | Charfield default 'MEDIUM'     | SMALL / MEDIUM / LARGE / FULL_WIDTH |
|     | Sort_order      | Int default 0                 | position on dashboard  |
|     | Is_active       | BooleanField default true     |                        |
|     | Created_at      | DateTimeField default now()   | audit                  |
|     | Updated_at      | DateTimeField                 | audit                  |

#### 3.37 tblDashboard

> Groups widgets into named dashboards that users can view.

| Key | Field        | Type                          | Notes                  |
|-----|--------------|-------------------------------|------------------------|
| PK  | Id           | Int                           |                        |
|     | Name         | Charfield not null             | e.g. "Stock Overview", "Sales Manager" |
|     | Description  | TextField                     |                        |
|     | Is_default   | BooleanField default false    | shown on login         |
|     | Is_active    | BooleanField default true     |                        |
| FK  | Created_by   | Int                           | FK → tblEmployee       |
|     | Created_at   | DateTimeField default now()   | audit                  |
|     | Updated_at   | DateTimeField                 | audit                  |

#### 3.38 tblDashboard_Widget_Link

> Many-to-many link between dashboards and widgets (a widget can appear on multiple dashboards).

| Key | Field        | Type                          | Notes                  |
|-----|--------------|-------------------------------|------------------------|
| PK  | Id           | Int                           |                        |
| FK  | Dashboard_id | Int not null                   | FK → tblDashboard      |
| FK  | Widget_id    | Int not null                   | FK → tblDashboard_Widget |
|     | Position_x   | Int default 0                 | grid column            |
|     | Position_y   | Int default 0                 | grid row               |
|     | Sort_order   | Int default 0                 | fallback ordering      |

---

### 7.2 Stock Reports

| # | Report Name | Description | Key Data Sources | Filters |
|---|-------------|-------------|------------------|---------|
| S1 | **Stock On Hand** | Current qty on hand, reserved, available per product per warehouse | tblStock, tblProduct, tblWarehouse | Warehouse, Product_type, Category, below reorder only |
| S2 | **Stock Valuation** | Total value of stock (qty × cost_price) per product/warehouse | tblStock, tblProduct | Warehouse, Product_type, as-at date |
| S3 | **Stock Movement History** | All stock ins/outs over a period with movement type and reference | tblStock_Movement, tblProduct | Date range, Warehouse, Product, Movement_type |
| S4 | **Reorder Report** | Products where qty_available ≤ reorder_level | tblStock, tblProduct | Warehouse, Product_type |
| S5 | **Stock Aging** | How long items have been in stock without movement | tblStock, tblStock_Movement | Warehouse, days threshold |
| S6 | **Slow-Moving / Dead Stock** | Products with no movement for X days | tblStock_Movement, tblProduct | Days threshold, Warehouse |
| S7 | **Stock Take Variance** | Compare physical count vs system qty (requires stock take process) | tblStock | Warehouse, date |
| S8 | **Warehouse Summary** | Summary per warehouse: total items, total value, utilisation | tblStock, tblWarehouse | — |

### 7.3 Sales Reports

| # | Report Name | Description | Key Data Sources | Filters |
|---|-------------|-------------|------------------|---------|
| SA1 | **Quotation Register** | All quotations with status, amounts, customer, employee | tblQuotation, tblCustomer, tblEmployee | Date range, Status, Customer, Employee |
| SA2 | **Quote Conversion Rate** | % of quotes that converted to orders | tblQuotation, tblOrder | Date range, Employee |
| SA3 | **Sales Order Register** | All orders with status, amounts, delivery status | tblOrder, tblCustomer | Date range, Status, Customer |
| SA4 | **Sales by Customer** | Revenue per customer over a period | tblInvoice, tblCustomer | Date range, Customer |
| SA5 | **Sales by Product** | Qty sold and revenue per product | tblInv_detail, tblProduct | Date range, Category, Product_type |
| SA6 | **Sales by Employee** | Revenue and order count per salesperson | tblOrder, tblInvoice, tblEmployee | Date range |
| SA7 | **Sales by Period** | Monthly/weekly/daily revenue trend | tblInvoice | Date range, grouping (day/week/month) |
| SA8 | **Outstanding Orders** | Orders not yet fully delivered | tblOrder, tblOrd_detail | Customer, date range |
| SA9 | **Delivery Register** | All deliveries with status and tracking | tblDelivery, tblOrder, tblCustomer | Date range, Status, Driver |
| SA10 | **Top Selling Products** | Products ranked by qty sold or revenue | tblInv_detail, tblProduct | Date range, top N |
| SA11 | **Gross Margin Report** | Revenue vs cost per product/customer (selling price − cost_price) | tblInv_detail, tblProduct, tblItem_Sales | Date range, Customer, Category |
| SA12 | **Discount Analysis** | Discounts given per customer/product/employee | tblInv_detail, tblOrd_detail | Date range |

### 7.4 Purchasing Reports

| # | Report Name | Description | Key Data Sources | Filters |
|---|-------------|-------------|------------------|---------|
| P1 | **Purchase Order Register** | All POs with status, supplier, amounts | tblPurchase_Order, tblSupplier | Date range, Status, Supplier |
| P2 | **Outstanding POs** | POs not yet fully received | tblPurchase_Order, tblPurchase_Order_Detail | Supplier, date range |
| P3 | **GRN Register** | All goods received notes with status | tblGoods_Received_Note, tblSupplier | Date range, Supplier, Warehouse |
| P4 | **Supplier Spend Analysis** | Total spend per supplier over a period | tblPurchase_Order, tblSupplier | Date range, Supplier |
| P5 | **Supplier Performance** | On-time delivery %, rejection rate | tblGoods_Received_Note, tblGRN_Detail | Supplier, date range |
| P6 | **Purchase Price Variance** | Actual cost vs expected cost per product | tblGRN_Detail, tblPurchase_Order_Detail | Date range, Supplier, Product |

### 7.5 Financial Reports

| # | Report Name | Description | Key Data Sources | Filters |
|---|-------------|-------------|------------------|---------|
| F1 | **Invoice Register** | All invoices with status, amounts, balance | tblInvoice, tblCustomer | Date range, Status, Customer |
| F2 | **Aged Debtors** | Outstanding balances grouped by aging buckets (Current, 30, 60, 90, 120+) | tblInvoice | As-at date, Customer |
| F3 | **Payment Register** | All payments received with method and reference | tblPayment, tblCustomer | Date range, Payment_method, Customer |
| F4 | **Cash Flow Summary** | Payments received vs period, projected from outstanding invoices | tblPayment, tblInvoice | Date range |
| F5 | **Credit Note Register** | All credit notes with reasons and linked invoices/returns | tblCredit_Note, tblReturn | Date range, Customer |
| F6 | **Revenue Summary** | Total revenue (excl VAT), VAT collected, total incl VAT by period | tblInvoice | Date range, grouping |
| F7 | **Customer Statement** | Per-customer: all invoices, payments, credit notes, running balance | tblInvoice, tblPayment, tblCredit_Note | Customer, date range |
| F8 | **VAT Report** | VAT collected on sales vs VAT paid on purchases for SARS submission | tblInvoice, tblPurchase_Order, tblTax_Rate | Tax period |
| F9 | **Overdue Invoices** | Invoices past due date with days overdue and balance | tblInvoice | As-at date, Customer |

### 7.6 Production Reports

| # | Report Name | Description | Key Data Sources | Filters |
|---|-------------|-------------|------------------|---------|
| PR1 | **Production Order Register** | All production orders with status, quantities, dates | tblProduction_Order, tblProduct | Date range, Status, Product |
| PR2 | **BOM Cost Analysis** | Estimated material cost per production item based on BOM | tblBill_of_Materials, tblProduct | Product |
| PR3 | **Material Usage Report** | Actual raw materials consumed vs planned (from BOM) | tblProduction_Order_Detail, tblBill_of_Materials | Date range, Product |
| PR4 | **Yield vs Waste** | Actual qty produced vs materials consumed; waste analysis | tblProduction_Order, tblProduction_Order_Detail | Date range, Product |
| PR5 | **Production Efficiency** | Actual time vs planned time per production order | tblProduction_Order | Date range |
| PR6 | **Raw Material Requirements** | Projected material needs based on planned production orders | tblProduction_Order, tblBill_of_Materials, tblStock | Date range |

### 7.7 Internal Use Reports

| # | Report Name | Description | Key Data Sources | Filters |
|---|-------------|-------------|------------------|---------|
| I1 | **Requisition Register** | All internal requisitions with status, department, requested/approved by | tblInternal_Requisition | Date range, Department, Status |
| I2 | **Consumption by Department** | Total qty and cost of internal items consumed per department | tblInternal_Requisition_Detail, tblProduct | Date range, Department |
| I3 | **Budget vs Actual Usage** | Actual monthly usage vs Max_monthly_usage per internal product | tblInternal_Requisition_Detail, tblItem_Internal | Month, Department |
| I4 | **Top Internal Consumables** | Most-used internal items ranked by qty or cost | tblInternal_Requisition_Detail, tblProduct | Date range, Department, top N |

### 7.8 HR / Employee Reports

| # | Report Name | Description | Key Data Sources | Filters |
|---|-------------|-------------|------------------|---------|
| H1 | **Employee Directory** | Active employees with positions and contact details | tblEmployee, tblEmp_Position | Active/Inactive, Position |
| H2 | **Salary History** | Salary changes over time per employee | tblEmp_Salary, tblEmployee | Employee, date range |
| H3 | **Employee Activity Log** | Documents created/processed by each employee (quotes, orders, etc.) | tblQuotation, tblOrder, tblInvoice, etc. | Employee, date range |

### 7.9 Dashboard Definitions

#### Dashboard 1: **Executive Overview**
| Widget | Type | Data |
|--------|------|------|
| Total Revenue (MTD) | KPI_CARD | Sum of tblInvoice.Total this month |
| Total Outstanding | KPI_CARD | Sum of tblInvoice.Balance where Balance > 0 |
| Stock Value | KPI_CARD | Sum of (tblStock.Qty_on_hand × tblProduct.Cost_price) |
| Active Customers | KPI_CARD | Count of tblCustomer where Is_active = true |
| Revenue Trend (12 months) | LINE_CHART | Monthly tblInvoice.Total |
| Top 10 Products by Revenue | BAR_CHART | tblInv_detail aggregated |
| Aged Debtors Summary | PIE_CHART | Buckets: Current, 30, 60, 90, 120+ |
| Overdue Invoices | TABLE | tblInvoice where Due_date < today and Balance > 0 |

#### Dashboard 2: **Stock Manager**
| Widget | Type | Data |
|--------|------|------|
| Total Products | KPI_CARD | Count by Product_type |
| Below Reorder Level | KPI_CARD | Count where qty_available ≤ reorder_level (with alert colour) |
| Stock Value by Warehouse | BAR_CHART | tblStock × tblProduct.Cost_price grouped by Warehouse |
| Recent Stock Movements | TABLE | Last 20 movements from tblStock_Movement |
| Reorder Alert List | TABLE | Products below reorder level with suggested qty |
| Stock Movement Trend | LINE_CHART | Daily in/out volumes over last 30 days |
| Slow-Moving Stock | TABLE | Products with no movement in 60+ days |

#### Dashboard 3: **Sales Manager**
| Widget | Type | Data |
|--------|------|------|
| Quotes Sent (MTD) | KPI_CARD | Count of tblQuotation this month |
| Quote Conversion Rate | KPI_CARD | % accepted/total |
| Orders (MTD) | KPI_CARD | Count + total value |
| Deliveries Pending | KPI_CARD | Count where Status != 'Delivered' |
| Sales by Employee | BAR_CHART | Revenue per employee this month |
| Outstanding Orders | TABLE | Orders not fully delivered |
| Top Customers (MTD) | BAR_CHART | Revenue by customer |

#### Dashboard 4: **Production Manager**
| Widget | Type | Data |
|--------|------|------|
| Production Orders (Active) | KPI_CARD | Count where Status = 'In Progress' |
| Completed This Month | KPI_CARD | Count where Status = 'Completed' this month |
| Material Cost (MTD) | KPI_CARD | Sum of tblProduction_Order_Detail.Amount |
| Waste % (MTD) | GAUGE | Waste_quantity / Qty_used average |
| Production Orders | TABLE | Recent/active orders with status |
| Raw Material Requirements | TABLE | Upcoming needs based on planned orders |

#### Dashboard 5: **Finance**
| Widget | Type | Data |
|--------|------|------|
| Revenue (MTD) | KPI_CARD | tblInvoice.Total this month |
| Payments Received (MTD) | KPI_CARD | tblPayment.Amount this month |
| Outstanding Balance | KPI_CARD | Total tblInvoice.Balance |
| Overdue Amount | KPI_CARD | Balance where past due (red if > threshold) |
| Aged Debtors | BAR_CHART | Stacked by aging bucket |
| Payment Trend (12 months) | LINE_CHART | Monthly payments received |
| Top Overdue Customers | TABLE | Customers with highest overdue balances |
| VAT Summary (current period) | KPI_CARD | VAT collected vs VAT paid |

---

## 8. Recommended Build Order

Since the goal is to start at **Stock**, the recommended implementation sequence is:

### Phase 1: Master Data & Product Inheritance
1. **tblEmployee** — staff who operate the system
2. **tblCustomer** — who we sell to
3. **tblSupplier** — who we buy from
4. **tblAddress** — shared addresses for customers and suppliers
5. **tblProduct** (base) — the product catalogue with `Product_type` discriminator
6. **tblItem_Sales** — sales extension (selling price, discount, margins)
7. **tblItem_Production** — production extension (yield, batch, instructions)
8. **tblItem_Internal** — internal use extension (department, budget, consumption)
9. **tblTax_Rate** — tax rates for line item calculations
10. **tblDocument_Sequence** — document numbering (incl. PRD, REQ types)

### Phase 2: Stock & Purchasing
11. **tblWarehouse** — where stock is stored
12. **tblStock** — current inventory levels (all product types)
13. **tblStock_Movement** — stock movement ledger (all movement types)
14. **tblPurchase_Order** + **tblPurchase_Order_Detail** — buying from suppliers (all types)
15. **tblGoods_Received_Note** + **tblGRN_Detail** — receiving stock

### Phase 3: Sales Flow (SALES items)
16. **tblQuotation** + **tblQuo_detail** — quoting customers
17. **tblOrder** + **tblOrd_detail** — confirmed orders
18. **tblDelivery** + **tblDel_detail** — dispatching goods
19. **tblInvoice** + **tblInv_detail** — billing

### Phase 4: Production Flow (PRODUCTION items)
20. **tblBill_of_Materials** — recipes / component lists
21. **tblProduction_Order** + **tblProduction_Order_Detail** — work orders, material consumption

### Phase 5: Internal Use Flow (INTERNAL items)
22. **tblInternal_Requisition** + **tblInternal_Requisition_Detail** — internal consumption requests

### Phase 6: Financial & Returns
23. **tblPayment** — recording payments
24. **tblReturn** + **tblReturn_Detail** — customer returns
25. **tblCredit_Note** — credit notes for returns/corrections
26. **tblEmp_Position** + **tblEmp_Salary** — employee HR data

### Phase 7: Reports & Dashboards
27. **tblReport_Template** — report definitions and saved queries
28. **tblReport_Schedule** — scheduled report generation and delivery
29. **tblDashboard** — named dashboards
30. **tblDashboard_Widget** — individual widget definitions (KPI cards, charts, tables)
31. **tblDashboard_Widget_Link** — assign widgets to dashboards with positioning
32. Create SQL views / queries for all reports listed in Section 7.2–7.8
33. Build the 5 dashboards defined in Section 7.9 (Executive, Stock Manager, Sales Manager, Production Manager, Finance)
