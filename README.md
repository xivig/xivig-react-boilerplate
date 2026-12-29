# XivigExpense — XIVIG Elite Expense Calculator

A privacy-first, client-side **Expense Calculator** styled with the **XIVIG Elite** design system ([xivig/xivig.github.io](https://github.com/xivig/xivig.github.io) — Luminous Indigo `#4059E8`, Porcelain Light / Obsidian Dark surfaces, Navy `#101B33` collapsible sidebar, sticky glass navbar, and executive telemetry stat cards) built on **React 19**, **TypeScript 6**, **Vite 8 (Rolldown)**, **Tailwind CSS 4**, **React Router 8**, **Vitest 5**, and **ESLint 10**.

## Routes & Features

- **`/` — XIVIG Front Page Showcase (`HomeLayout` + `LandingPage`)**
  - Sticky glass navbar, ambient indigo/cyan hero glows, gradient headline, 3-item highlights strip, live macOS-style dashboard preview window with floating metric badges, tech stack ribbon, 4-column platform pillars, and dark navy CTA banner.
- **`/dashboard` — Executive Expense Dashboard (`AdminLayout` + `DashboardPage`)**
  - Collapsible deep-navy sidebar (`256px` / `76px` desktop, slide-over drawer mobile) and sticky `68px` topbar.
  - 4-column XIVIG `stat-card` KPI row (Net Balance, Total Income, Total Expenses, Budget Remaining with progress bar).
  - Quick Expense Calculator form with safe recursive-descent math parser (`+`, `-`, `*`, `/`, parentheses — no `eval()`).
  - Category Breakdown Donut Chart with Chart/Table toggle, 6-month Cashflow Trajectory chart, Budget Health alerts, Quick Actions, and Recent Transactions list.
- **`/transactions` — Full Ledger (`TransactionsPage`)**
  - Debounced search, type/category/month filters, sorting, filtered subtotals, inline Edit modal, deletion, CSV export, reset demo data, and clear all.
- **`/budget` — Budget & Analytics (`BudgetPage`)**
  - Monthly budget goal, multi-currency switcher (`USD`, `EUR`, `GBP`, `INR`, `JPY`), safe daily allowance, projected spend, savings rate, **Bill Splitter Calculator**, 6-month cashflow chart, and category share table.

## Quick Start

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite 8 dev server with HMR |
| `npm run build` | Type-check and build production bundle into `dist/` |
| `npm run test:run` | Run Vitest 5 unit & integration test suite |
| `npm run lint` | Run ESLint 10 checks |
| `npm run typecheck` | Run strict TypeScript 6 checks |
| `npm run format` / `format:check` | Format / verify code with Prettier 3 |
| `npm run audit:check` | Fail on high/critical npm vulnerabilities |
| `npm run check` | Run format check, lint, typecheck, tests, and build |

## License

[MIT](LICENSE)
