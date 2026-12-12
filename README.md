# Harvest — Enterprise FP&A & Manufacturing Costing Platform

Harvest is a multi-tenant Financial Planning & Analysis (FP&A) and manufacturing costing platform built for food and consumer-goods manufacturers. It brings together budgeting, rolling forecasts, variance analysis, scenario modeling, bill-of-materials (BOM) costing, raw material price tracking, Excel actuals imports, role-based access control, and full audit logging in one workspace.

**Live demo:** (link to be added)

## Key Capabilities

- **Executive Dashboard:** Real-time financial KPIs (Revenue, Expenses, Gross Profit, Net Profit, Budget Utilization, Cash Balance, Pending Approvals), revenue vs. budget charts, costing summary, top products & customers, alerts, and live FX rates widget.
- **Budgeting & Rolling Forecasts:** Multi-cycle annual and quarterly budget workflows with approval states (`draft`, `submitted`, `approved`, `locked`), line-item account trees, and driver-based or rolling forecast generation.
- **Variance & Year-over-Year Analysis:** Budget vs. Actual, Budget vs. Forecast, Actual vs. Forecast, and Three-Way Variance reporting with account/site/product/customer filters and CSV export.
- **Scenario Modeling:** Simulate raw material price inflation, FX shifts, demand changes, and facility expansions, including product-level costing impact and AI-assisted scenario suggestions.
- **BOM Recipes & Product Costing:** Multi-version bill of materials with material, packaging, labor, overhead, yield, and wastage tracking, BOM explosion for production planning, and per-SKU standard vs. actual costing breakdowns.
- **Excel Actuals & Master Data Imports:** Structured import mapping, validation preview, pre-validated batch review, and posting workflows for general ledger and sales actuals.
- **Governance & Localization:** Multi-company switching, 10 configurable roles & permissions, approval queues, full old-value → new-value audit log diffs, dark/light themes, and English / Arabic (RTL) interface toggle.

## Tech Stack

- **Frontend:** Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS 4, TanStack React Query, Recharts, Axios, Lucide icons (`frontend/`)
- **Backend:** NestJS, Prisma ORM, MySQL / MariaDB (`backend/`)
- **Desktop Launcher:** Electron (`launcher/`, kept intact in repository; not exposed in web demo)

## Screenshots

Saved in [`docs/screenshots/`](docs/screenshots/):

- `01-dashboard.png` — Executive Dashboard & KPIs
- `02-budgets.png` — Budget Cycles
- `03-forecasts.png` — Rolling Forecasts
- `04-variance.png` — Budget vs. Actual Variance Analysis
- `05-scenarios.png` — Scenario Modeling
- `06-reports.png` — Financial & Costing Reports
- `07-year-comparison.png` — Year-over-Year Financial Comparison
- `08-bom-recipes.png` — Bill of Materials Recipes & Yield/Cost Shares
- `09-products.png` — Products & Costing Breakdown
- `10-materials.png` — Raw Materials Catalog
- `11-raw-material-prices.png` — Raw Material Price History
- `12-actual-imports.png` — Excel Actuals Import (with pre-validated sample batch)
- `13-headcount-plans.png` — Workforce & Headcount Planning
- `14-inventory.png` — Inventory Coverage & Snapshots
- `15-customers.png` — Customers & Pricing Master Data
- `16-audit-logs.png` — Audit Logs with Operator Names & Value Diffs
- `17-roles.png` — Roles & Permissions

## Running Locally

### 1. Standalone Demo Mode (Frontend Only — No Backend or Database Needed)

```bash
cd frontend
npm install
NEXT_PUBLIC_DEMO_MODE=true npm run dev
```

Open `http://localhost:3000`. You will land directly on the dashboard signed in as a demo administrator for **Northwind Foods Inc.** (USD) with 24 months of sample data (FY2025–FY2026). All create, edit, and delete actions update in-memory state and reset on reload.

To build the static production bundle for Vercel:

```bash
cd frontend
NEXT_PUBLIC_DEMO_MODE=true npm run build
```

### 2. Full-Stack Mode (With NestJS Backend & MySQL)

1. Configure `backend/.env` from `backend/env.example` and start MySQL/MariaDB.
2. Run migrations and optional demo seed:
   ```bash
   cd backend
   npm install
   npx prisma migrate deploy
   npm run build
   npm run start:prod
   ```
3. Configure `frontend/.env.local` from `frontend/.env.example` with `NEXT_PUBLIC_DEMO_MODE=false` and `NEXT_PUBLIC_API_URL=http://localhost:3001/api`, then run:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
