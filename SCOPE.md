# Feature Scope — Pakwan Shop & Restaurant Management System

Status: **Locked** (2026-12-03)

## 1. Business context

- One owner, **two branches** at separate locations.
- Each branch has its own stock, sales, cash and expenses.
- The owner sees each branch separately and both branches combined.
- Pakwan/mithai and restaurant food are all **produced in batches**. Nothing is cooked to order for stock purposes.

## 2. Platform & tech

| Area | Decision |
|---|---|
| App type | Web app (PWA) with offline support for billing |
| Frontend | Next.js (React) |
| Backend | NestJS |
| Database | PostgreSQL |
| UI / receipt language | English |
| Hosting | To be decided later; development runs locally |

## 3. Users & roles

| Role | Access |
|---|---|
| **Owner / Admin** | All branches, settings, menu, prices, inventory, purchasing, expenses, reports |
| **Cashier** | Assigned to one branch. Billing, payments, receipt printing and their own shift closing only |

Waiters and kitchen staff do **not** use the system.

## 4. Features

### 4.1 Menu
- Menu items with a name, category and price.
- Items are priced either **per unit** (e.g. plate) or **per kg** (weight-based).
- Prices are the same at both branches.

### 4.2 Billing (POS)
- **Order types:**
  - **Dine-in:** the order stays open on a table and items can be added until the bill is paid and closed.
  - **Takeaway:** order and payment happen at the counter.
  - **Weight-based:** the cashier types in the weight (e.g. 0.750 kg) and the price comes from the per-kg rate.
  - **Home delivery:** saves the customer's name, phone and address, and adds a delivery charge.
- **Customers:** a returning delivery customer is looked up by phone number.
- **Discounts:** on the whole bill or on a single item, as a percentage or a fixed amount.
- **Tax:** a single tax rate set by the owner and applied to the bill.
- **Payment methods:** cash or card. The system only records which one was used.
- **Receipt:** printed on an 80mm thermal printer.
- **Shift / cash closing:** at the end of the day, compares expected cash with counted cash and records the difference.

### 4.3 Inventory
- **Raw materials** have a unit (kg, litre or pcs), a stock level for each branch and a minimum (low-stock) level.
- **Recipes** say how much raw material one batch of a finished item uses.
- **Batch production entry:** reduces raw materials by the recipe amounts and increases the finished-goods stock.
- **Sales** reduce the finished-goods stock.
- **Wastage entry** records spoiled raw material or finished goods.
- **Low-stock alert** warns when an item falls below its minimum level.
- **Stock transfer** moves raw materials or finished goods from one branch to the other.
- **Costing** uses the weighted average purchase cost.

### 4.4 Purchasing
- One **supplier** list is shared by both branches.
- A **purchase entry** records the supplier, items, quantity and rate, and increases that branch's stock.
- **Supplier payable:** each purchase adds to the balance owed, and recorded payments reduce it.

### 4.5 Expenses
- Expenses (electricity, rent, salaries, etc.) are recorded per branch with a category.

### 4.6 Reports (owner)
- Daily sales, split between cash and card.
- Shift / cash closing history.
- Item-wise sales and top sellers.
- Profit, using sales minus recipe-based cost.
- Expenses and net profit.
- Every report can be filtered by branch or show both branches combined, plus a date range.

## 5. Offline behaviour
- **Offline:** billing, receipt printing and shift closing keep working, and sync once the connection returns.
- **Online only:** inventory, purchasing, expenses, menu management and reports.

## 6. Out of scope
- Waiter app, kitchen display, kitchen order ticket (KOT) printing
- Customer credit (udhaar / khata)
- JazzCash, Easypaisa or bank transfer payments
- FBR / PRA POS integration
- Deals, combos and item variants (half/full, small/large)
- Different prices at each branch
- Weighing-scale integration
- Barcode or label printing
- Rider assignment and delivery status tracking
- Foodpanda orders

## 7. Delivery phases

| Phase | Contents |
|---|---|
| **1** | Auth & roles, branches, menu, billing (all 4 order types), discounts, tax, receipt printing, shift closing, daily sales report |
| **2** | Raw materials, recipes, batch production, finished-goods stock, purchasing, suppliers and payables, wastage, low-stock alerts |
| **3** | Stock transfer, expenses, item-wise and profit reports, offline billing with sync |

## 8. Assumptions (confirmed unless noted)
1. Only billing works offline.
2. A dine-in order stays open on its table until it is paid.
3. Weight-based items use a per-kg rate, and the cashier enters the weight by hand.
4. Stock is valued at weighted average cost.
5. There is one supplier list, and purchases are recorded per branch.
6. Expenses are recorded per branch.
7. There is a single tax rate, set by the owner, and it is **added on top** of the price (exclusive). Tax is calculated on the subtotal after discounts.
