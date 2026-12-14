# Folder structure

The one place that shows where code goes. The reasons are in `FRONTEND.md`. Folders are created when their first file is needed, never empty.

## 1. Whole project

```
serdeo/
├─ apps/
│  ├─ web/                 Next.js. Both dashboards, sign-in and customer pages
│  ├─ mock-api/            Sample-data server for the demo. Removed when the API is ready
│  ├─ api/                 NestJS API                       (after the frontend)
│  ├─ worker/              Background jobs and webhooks     (after the frontend)
│  └─ mobile/              Flutter technician app           (later)
├─ packages/
│  ├─ ui/                  Shared components and page templates
│  ├─ contracts/           Zod schemas and types for every request and response
│  ├─ access/              Permissions, roles, can()
│  ├─ domain/              Pure rules: money, tax, availability, status changes
│  ├─ i18n/                English and Arabic text, dates, numbers, currencies
│  ├─ config/              Shared TypeScript and lint settings
│  └─ db/                  Tables, migrations               (after the frontend)
├─ docs/
├─ design/                 Approved prototypes and UI kit
├─ CLAUDE.md
├─ package.json
├─ pnpm-workspace.yaml
└─ turbo.json
```

## 2. The web app

```
apps/web/
├─ app/                              Routes only. Each page.tsx re-exports a page from src/_pages
│  ├─ layout.tsx                     Language, direction, fonts, providers
│  ├─ not-found.tsx
│  ├─ global-error.tsx
│  ├─ setup/                         Set-up steps after sign-up. FocusLayout: no menu
│  ├─ (auth)/
│  │  ├─ sign-in/page.tsx            One sign-in for every role
│  │  ├─ sign-up/page.tsx
│  │  ├─ verify/page.tsx             Email code and two-step code
│  │  └─ reset-password/page.tsx
│  ├─ (business)/                    Business owner
│  │  ├─ layout.tsx                  Menu and header
│  │  ├─ error.tsx
│  │  ├─ dashboard/page.tsx
│  │  ├─ calendar/page.tsx
│  │  ├─ jobs/
│  │  │  ├─ page.tsx                 List
│  │  │  ├─ loading.tsx              Skeleton
│  │  │  └─ [id]/page.tsx            Details
│  │  ├─ customers/                  page, import, [id]
│  │  ├─ leads/
│  │  ├─ quotes/                     page, new, [id], [id]/edit
│  │  ├─ invoices/                   page, new, [id], [id]/edit
│  │  ├─ payments/
│  │  ├─ services/
│  │  ├─ team/
│  │  ├─ inbox/
│  │  ├─ ai-assistant/
│  │  ├─ marketing/
│  │  ├─ reports/
│  │  ├─ settings/[section]/
│  │  └─ help/
│  ├─ admin/                         Super admin
│  │  ├─ layout.tsx
│  │  ├─ error.tsx
│  │  ├─ page.tsx                    Overview
│  │  ├─ businesses/                 page, [id]
│  │  ├─ subscriptions/
│  │  ├─ billing/
│  │  ├─ usage/
│  │  ├─ integrations/
│  │  ├─ marketing/
│  │  ├─ support/
│  │  ├─ health/
│  │  └─ settings/[section]/
│  └─ (public)/                      Customer, no sign-in
│     ├─ q/[token]/page.tsx          Approve a quote
│     └─ pay/[token]/page.tsx        Pay an invoice
├─ proxy.ts                          No session: go to sign-in
├─ src/
│  ├─ _app/
│  │  ├─ layouts/                    Root layout, fonts, providers
│  │  ├─ navigation/                 One menu list. Each item has its permission
│  │  └─ styles/globals.css
│  ├─ _pages/
│  │  ├─ account/                    sign-in, sign-up, verify, reset-password, setup
│  │  ├─ business/                   dashboard, calendar, jobs, job, customers,
│  │  │                              customer, import, leads, tracking, services, team, inbox,
│  │  │                              assistant, marketing, reports, settings, help
│  │  │  └─ billing/                 quotes, quote, invoices, invoice, edit-document, payments
│  │  ├─ admin/                      overview, businesses, business, subscriptions, billing,
│  │  │                              usage, integrations, marketing, support, health, settings
│  │  ├─ notifications/              The full list, for both roles
│  │  └─ public/                     customer-document (quote or invoice behind a link)
│  ├─ widgets/
│  │  ├─ app-shell/                  Sidebar, header, account banners, phone tools
│  │  ├─ document-editor/            Quotes and invoices use the same editor
│  │  └─ live-map/                   Mapbox map of technicians, routes and visits
│  ├─ features/                      Actions used on more than one page
│  │  ├─ book-job/
│  │  ├─ cancel-job/
│  │  ├─ approve-work/               Check photos, then release the payment link
│  │  ├─ send-payment-link/
│  │  ├─ record-payment/
│  │  ├─ save-customer/
│  │  ├─ export-list/
│  │  ├─ suspend-business/
│  │  ├─ view-as-owner/
│  │  ├─ switch-language/
│  │  ├─ switch-theme/               Light, dark or same as device
│  │  ├─ read-notifications/         Bell, unread counts
│  │  └─ search-everything/          Search menu, Ctrl K
│  ├─ entities/                      Business objects: data, status badge, small display parts
│  │  ├─ session/
│  │  ├─ job/
│  │  ├─ customer/
│  │  ├─ lead/
│  │  ├─ tracking/                   Technician location, state and arrival time
│  │  ├─ quote/
│  │  ├─ invoice/
│  │  ├─ payment/
│  │  ├─ service/
│  │  ├─ team-member/
│  │  ├─ conversation/
│  │  ├─ campaign/
│  │  ├─ business/
│  │  ├─ plan/
│  │  ├─ subscription/
│  │  └─ ticket/
│  └─ shared/
│     ├─ api/                        API client, errors, query client
│     ├─ auth/                       Read session, requirePermission(). Server only
│     ├─ config/                     Environment values, checked at start
│     ├─ form/                       useAppForm: Zod checks, errors in the user's language
│     ├─ i18n/                       Reads and saves the language
│     ├─ theme/                      Reads and saves the theme
│     ├─ lib/                        Small helpers
│     └─ routes/                     All page addresses in one file
├─ e2e/                              Playwright tests for full flows
├─ next.config.ts
├─ steiger.config.ts                 Checks the folder rules
└─ tsconfig.json
```

## 3. Inside one slice

Only the folders a slice needs.

```
entities/job/
├─ api/
│  ├─ job.queries.ts         Keys, requests and fresh time
│  └─ job.server.ts          First load on the server
├─ model/job-status.ts       Status: words and colour
├─ ui/job-status-badge.tsx
├─ index.ts                  What other code may import
└─ index.server.ts           The same, server only

features/cancel-job/
├─ api/use-cancel-job.ts     The change, and which lists to refresh
├─ ui/cancel-job-dialog.tsx  Uses ConfirmDialog
├─ ui/cancel-job-dialog.test.tsx
└─ index.ts

_pages/business/jobs/
├─ config/columns.tsx        Table columns
├─ config/filters.ts         Filters and views
├─ ui/jobs-page.tsx          Puts ListPage together
├─ ui/jobs-skeleton.tsx
└─ index.ts
```

## 4. Shared packages

```
packages/ui/src/
├─ components/       shadcn parts: button, input, dialog, table, skeleton, toast ...
├─ patterns/         data-table, filter-bar, form-dialog, confirm-dialog, query-state,
│                    empty-state, error-state, locked-state, status-badge, stat-card,
│                    page-header, details-list, timeline, photo-gallery, charts
├─ templates/        list-page, details-page, settings-page, dashboard-page
├─ hooks/
├─ lib/
└─ styles/theme.css  Colours, fonts, spacing

packages/contracts/src/    One file per module: job.ts, customer.ts, invoice.ts ...
packages/access/src/       permissions.ts, roles.ts, can.ts
packages/domain/src/       money/, tax/, availability/, job/, quote/, invoice/, subscription/
packages/i18n/src/         messages/en/, messages/ar/ (one file per module), format/

apps/mock-api/src/
├─ routes/           One file per module, same addresses as the real API
├─ data/             Sample businesses, customers, jobs
└─ server.ts
```

## 5. Where does my code go?

| I am adding | Put it in |
|---|---|
| A new page | `_pages/business` or `_pages/admin`, plus one route file in `app/`. At most 20 folders in a group, then make a subgroup such as `business/billing` |
| A part used on one page | That page's `ui/` folder |
| An action used on 2 or more pages | `features/` |
| A request for data | The entity's `api/` folder |
| A large block used on many pages | `widgets/` |
| A part that knows nothing about the business | `packages/ui` |
| A calculation or status rule | `packages/domain` |
| A new role | `packages/access/src/roles.ts` |
| Any text | `packages/i18n`, English and Arabic |

Rules:
1. Imports go one way: `_app → _pages → widgets → features → entities → shared → packages`.
2. Slices on the same layer do not import each other.
3. Import a slice only through its `index.ts`.
4. File names are `kebab-case`. Tests sit next to the file they test.
5. No folders named `utils`, `common` or `helpers`. The name says what is inside.

## 6. The API, later

```
apps/api/src/
├─ modules/          auth, businesses, customers, leads, jobs, calendar, quotes, invoices,
│  │                 payments, services, team, inbox, ai, marketing, reports, support, plans
│  └─ jobs/          jobs.module.ts, jobs.controller.ts, jobs.service.ts, jobs.repository.ts
├─ common/           Permission guard, business scope, audit log, errors
└─ main.ts
```
