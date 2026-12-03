# Implementation Plan — Phase 1 (Billing)

Source of truth for features: [SCOPE.md](SCOPE.md)

## 1. Goal

When Phase 1 is done, a cashier at either branch can:

- log in and open a shift
- take dine-in, takeaway, weight-based and delivery orders
- apply discounts and tax
- take cash or card payment and print an 80mm receipt
- close the shift with a cash count

The owner can manage branches, users, menu, tables and settings, and can see the daily sales report for each branch or both combined.

**Not in Phase 1:** stock deduction, inventory, purchasing, offline mode (these come in Phases 2 and 3).

## 2. Technical decisions

| Area | Decision | Reason |
|---|---|---|
| Repo | Monorepo with npm workspaces: `apps/api`, `apps/web`, `packages/shared` | Backend and frontend share types and the bill calculation |
| Backend | NestJS + TypeORM + PostgreSQL, using TypeORM migrations | The relational data in Phases 2 and 3 (stock, costing) needs transactions |
| Frontend | Next.js (App Router), TanStack Query, Tailwind + shadcn/ui | The POS screen is interactive, so it uses client components. Admin pages use server components. |
| Auth | Username + password, JWT in an httpOnly cookie, roles `Owner` / `Cashier` | Simple, and keeps the token away from browser JavaScript |
| Money | `numeric(12,2)` in the DB, integer paisa inside the calculation | Avoids floating-point rounding errors |
| Weight | `numeric(10,3)` kg | Gram precision (0.750 kg) |
| Bill calculation | Pure function in `packages/shared/domain/billing` | The POS shows a live preview; the API recalculates and is authoritative |
| Receipt printing | Browser print page with 80mm print CSS | Works with any thermal printer that has a Windows driver, and needs no extra software |
| Local dev | Docker Compose for PostgreSQL | Same database on every machine |
| Tests | Vitest everywhere (API, shared domain, web + Testing Library), Playwright (one end-to-end billing flow) | Nest 12 ships with Vitest, so one runner for all |

## 3. Repository structure

```
food/
├─ apps/
│  ├─ api/src/
│  │  ├─ auth/  users/  branches/  settings/
│  │  ├─ menu/  tables/  customers/
│  │  ├─ orders/  shifts/  reports/
│  │  └─ database/migrations/
│  └─ web/
│     ├─ app/
│     │  ├─ (auth)/login/
│     │  ├─ pos/                 ← cashier
│     │  └─ admin/               ← owner: branches, users, menu, tables, settings, reports
│     ├─ features/<feature>/     ← hooks, API clients, components per feature
│     └─ components/ui/          ← shared UI components
├─ packages/shared/
│  ├─ interfaces/<feature>/      ← API request/response types
│  └─ domain/billing/            ← calculateBill() + tests
└─ docker-compose.yml
```

## 4. Data model (Phase 1)

| Entity | Key fields |
|---|---|
| `Branch` | name, address, phone, receiptFooter, isActive |
| `User` | username, passwordHash, fullName, role (`Owner` \| `Cashier`), branchId (null for owner), isActive |
| `Setting` | taxRatePercent (one rate for the whole business) |
| `MenuCategory` | name, sortOrder, isActive |
| `MenuItem` | categoryId, name, pricingUnit (`Piece` \| `Kg`), price, isActive |
| `DiningTable` | branchId, name/number, isActive |
| `Customer` | phone (unique), name, address |
| `Shift` | branchId, cashierId, openedAt, openingCash, closedAt, countedCash, expectedCash, difference |
| `Order` | branchId, shiftId, orderNumber (per branch per day), type (`DineIn` \| `Takeaway` \| `Delivery`), status (`Open` \| `Paid` \| `Cancelled`), tableId, customerId, deliveryAddress, deliveryCharge, billDiscount, subtotal, discountTotal, taxRatePercent, taxAmount, roundingAdjustment, total, paymentMethod (`Cash` \| `Card`), amountTendered, changeGiven, paidAt, cancelledById, cancelReason, cancelledAt |
| `OrderItem` | orderId, menuItemId, itemNameSnapshot, pricingUnit, unitPrice (snapshot), quantity (pieces or kg), itemDiscount, lineTotal |

Notes:
- A weight-based sale is an `OrderItem` whose `pricingUnit = Kg`, not a separate order type. It can be part of a takeaway, delivery or dine-in order.
- Item name, price and tax rate are copied onto the order, so later menu or tax changes don't alter old bills.

## 5. Bill calculation rules (`calculateBill`)

1. Line total = unit price × quantity (for a Kg item the quantity is the weight), minus the item discount.
2. Subtotal = sum of line totals.
3. Bill discount (% or fixed) is applied to the subtotal.
4. Tax = (subtotal − bill discount) × tax rate. Tax is added on top and applies to food only.
5. Delivery charge is added after tax and is not taxed.
6. Total = discounted subtotal + tax + delivery charge, **rounded to the nearest rupee**. The difference is stored as `roundingAdjustment`.
7. Change = amount tendered − total (cash only; must be ≥ 0).

Validation: a discount can't exceed the amount it applies to, quantity must be > 0, and kg is rounded to 3 decimals.

## 5a. Cancellation rules

- **Cashier:** can add, change or remove items, or cancel the whole order, while it is `Open`.
- **Owner only:** can cancel a `Paid` bill, and must give a reason. The bill stays in the database as `Cancelled`, and the daily report lists it separately.
- A closed shift's summary does not change. A paid bill cancelled later shows only in the daily report.

## 5b. Shift rules

- A shift opens with an opening cash amount.
- Expected cash = opening cash + cash sales during the shift.

## 6. Tasks

Each task is a vertical slice that ends in a working, tested state.

| # | Task | Done when |
|---|---|---|
| **T1** ✅ | **Monorepo scaffold:** npm workspaces, strict tsconfig, oxlint (API) + ESLint (web) + Prettier, Docker Compose Postgres, root scripts (`dev`, `build`, `test`, `lint`) | `pnpm build`, `pnpm test` and `pnpm lint` pass on an empty app |
| **T2** ✅ | **API foundation:** validated env config, TypeORM + migrations, global ValidationPipe (`whitelist`), `/api/health` | API starts, migration runs, `/health` returns OK |
| **T3** ✅ | **Auth & users:** User entity, login/logout, JWT cookie, `RolesGuard`, seed the first owner (branch-access check moves to T4, where the first branch-scoped endpoints are). Web: login page and route protection (`/pos` for cashiers, `/admin` for the owner) | Owner and cashier log in and each reaches only their own area. Guards have tests. |
| **T4** ✅ | **Branches, users & settings (admin):** CRUD for branches and cashier users (assigned to a branch), tax rate setting, receipt header/footer per branch | The owner can create a branch and a cashier and set the tax rate |
| **T5** ✅ | **Menu (admin):** categories and items (Piece or Kg pricing), activate/deactivate | Items appear in the admin list, and inactive items are hidden from the POS |
| **T6** ✅ | **Tables (admin):** tables per branch | Each branch has its own table list |
| **T7** ✅ | **Billing domain:** `calculateBill()` in `packages/shared` with full unit tests (discounts, kg, tax, delivery, rounding, edge cases) | All bill rules in section 5 are covered by tests |
| **T8** ✅ | **Shifts:** open a shift with opening cash. Billing is blocked without an open shift. | A cashier can't create an order without an open shift |
| **T9** ✅ | **Orders API:** create an order by type; add, update and remove items while it is Open; discounts; delivery customer looked up by phone; pay (cash/card); order number per branch per day; cancellation per section 5a (owner-only for paid bills, with a reason). The server recalculates the total with `calculateBill`, and every step runs in a transaction. | API tests cover all 4 flows. A client-sent total is ignored. A cashier can't touch another branch's orders. |
| **T10** | **POS screen:** category tabs + item grid, cart, order-type selector, weight-entry dialog for Kg items, discount dialog, delivery customer form, list of open dine-in tables, payment dialog with change calculation, keyboard-friendly | A cashier completes each order type end to end in the browser |
| **T11** | **Receipt:** 80mm print page (branch header, items, discount, tax, total, payment, change, footer). Prints automatically after payment, and the last receipt can be reprinted. | Receipt prints correctly on an 80mm printer (or in a PDF preview) |
| **T12** | **Shift closing:** expected cash = opening cash + cash sales. The cashier enters the counted cash, the difference is recorded, and a closing summary is printed. | Closing summary matches the sales recorded during the shift |
| **T13** | **Daily sales report (owner):** filter by date and branch (or both combined). Shows order count, sales by order type, cash vs card, discounts, tax, total, shift differences, and cancelled bills with their reasons. | Report totals match the orders in the database |
| **T14** | **End-to-end check:** Playwright test (login → open shift → takeaway with a Kg item → pay cash → close shift), plus a full typecheck, test and build | Everything is green |

Order: T1 → T2 → T3 → T4 → T5 / T6 / T7 (in parallel) → T8 → T9 → T10 → T11 → T12 → T13 → T14

## 7. Decisions log

| Date | Decision |
|---|---|
| 2026-12-03 | Cashier edits or cancels Open orders. Only the owner cancels Paid bills, with a reason. |
| 2026-12-03 | The final total is rounded to the nearest rupee. |
| 2026-12-03 | Tax applies to food only, not to the delivery charge. |
| 2026-12-03 | Each shift starts with an opening cash amount. |
| 2026-12-03 | npm workspaces instead of pnpm (pnpm not installed). |
| 2026-12-03 | Vitest instead of Jest (Nest 12 default). |
| 2026-12-03 | `@nestjs/observe` telemetry removed from the Nest scaffold (not requested; sends data to a third party). |
| 2026-12-03 | Local ports: web 3000, API 4000, Postgres 5433 (5432 is used by another service on the dev machine). |
| 2026-12-03 | DB tables and columns use snake_case (custom TypeORM naming strategy). All API routes are under `/api`. |
| 2026-12-03 | Migrations run from the compiled `dist` build (`npm run migration:run -w @food/api`); no ts-node. |
| 2026-12-03 | No custom exception filter yet; Nest's built-in one is enough until domain errors exist (added with T9 if needed). |
| 2026-12-03 | Auth uses `@nestjs/jwt` + own guards (not the new `@nestjs/authentication`, which is still v0.1). Session = JWT in httpOnly `food_session` cookie, 12h, user re-checked in the DB on every request so a deactivated user is locked out at once. |
| 2026-12-03 | Passwords hashed with Node's built-in scrypt (no native dependency). Login is rate-limited to 10 attempts per minute per IP. |
| 2026-12-03 | Web calls the API through a Next.js rewrite (`/api/*` → API), so the cookie is same-origin. Pages check login and role on the client; the API is the security boundary. |
| 2026-12-03 | UI: shadcn/ui (Base UI), IBM Plex Sans with tabular numbers, saffron primary colour, light theme only. App name shown as "Pakwan POS" until the real shop name is known. |
| 2026-12-03 | Vitest 5 across the repo. `@testing-library/jest-dom` dropped: its types don't work with Vitest 5. |
| 2026-12-03 | The owner seed runs with `node` directly; `npm run` on Windows garbles arguments that contain spaces. |
| 2026-12-03 | Branches and cashiers are never deleted, only deactivated, so old bills keep their links. A branch with active cashiers cannot be deactivated. |
| 2026-12-03 | Only one owner; the admin screens create cashiers only. The owner can reset a cashier's password. |
| 2026-12-03 | A cashier can read their own branch (for the receipt header) and the tax rate, but not change them. Branch access is checked with `canAccessBranch`. |
| 2026-12-03 | Tax rate lives in a single-row `business_settings` table (0–100, 2 decimals), shared by both branches. |
| 2026-12-03 | Field limits (name lengths, username pattern, password length) live in `@food/shared`, used by both API validation and web forms. |
| 2026-12-03 | Menu: one menu for both branches. Category names are unique; item names are unique within a category. Categories are ordered by a "display order" number. Price > 0, up to Rs 1,000,000, 2 decimals. |
| 2026-12-03 | Menu items, categories and tables are deactivated, never deleted. Cashiers only see active items in active categories, and active tables of their own branch. |
| 2026-12-03 | Tables are per branch (`/branches/:branchId/tables`); names unique within a branch. |
| 2026-12-03 | Billing maths runs in integer paisa. Every intermediate amount (weight × price, % discounts, tax) is rounded to the nearest paisa, half up; the final total is rounded once to the nearest rupee, half up. |
| 2026-12-03 | Item discounts apply first, then the bill discount; each can be a percent (0–100, 2 decimals) or a fixed amount no larger than what it applies to. |
| 2026-12-03 | Piece quantity is a whole number from 1 to 9,999; weight is up to 3 decimals (grams), more than 0 and at most 1,000 kg. Delivery charge 0–100,000. |
| 2026-12-03 | Shifts: only cashiers open them, at their own branch, with opening cash Rs 0–1,000,000. One open shift per cashier (enforced by a partial unique index, so simultaneous opens are safe); each cashier has their own drawer. `ShiftsService.requireOpenShift` is the check T9 uses to block orders without a shift. |
| 2026-12-03 | e2e tests sign in with a directly issued session cookie (`sessionCookie`) unless they test the login itself, so the login rate limit does not trip them. |
| 2026-12-03 | Every order starts `Open`. Takeaway is usually paid at once; dine-in stays open on its table; delivery stays open until the rider brings the cash back (user decision). |
| 2026-12-03 | Open orders are shared by all cashiers of the branch; the payment is credited to the shift of the cashier who takes it (`paidShiftId`) (user decision). |
| 2026-12-03 | Order numbers restart at 1 each day per branch, at midnight Asia/Karachi, allocated with a row-locked counter (`order_counters`) so simultaneous orders never share a number. |
| 2026-12-03 | One open order per table (partial unique index). Delivery needs phone, name and address; the customer is found by phone and keeps the latest details. Item name, unit price and tax rate are copied onto the order. |
| 2026-12-03 | Card payments record the exact total and no change. A cashier can cancel an open order (reason optional); only the owner can cancel a paid bill, with a reason of 3+ characters. |
| 2026-12-03 | Removing an item that would leave a fixed bill discount larger than the subtotal is rejected; the cashier changes the discount first. Billing rule errors (`BillValidationError`) become HTTP 400 through one global filter. |
| 2026-12-03 | Database e2e test files run one after another (`fileParallelism: false`) because some change the shared tax rate. |
