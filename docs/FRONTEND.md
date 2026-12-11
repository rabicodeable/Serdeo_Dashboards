# Frontend plan: both dashboards

**Status: approved 2026-12-11.** Folder tree: `STRUCTURE.md`.

Covers the real Next.js frontend for the super-admin and business dashboards, running on sample data (D-13). The backend phases in `PLAN.md` follow after it. The prototypes are the reference for content and flows. The UI kit (link in `PROGRESS.md`) is the reference for how every component looks and behaves.

## 1. Stack

| Need | Choice |
|---|---|
| Framework | Next.js App Router, React, TypeScript strict |
| Structure | Feature-Sliced Design (FSD), checked by the Steiger linter |
| UI | shadcn/ui (on Base UI, its current default) and Tailwind CSS, in one shared package |
| Server data and cache | TanStack Query |
| Tables | Our own `DataTable`; the API sorts, filters and pages (D-66) |
| Icons | Iconsax, line and filled (D-65) |
| Forms | React Hook Form with Zod |
| Filters, tabs, pages | Kept in the URL (nuqs) |
| Languages | next-intl, English and Arabic |
| Charts | Our own `TrendChart` (bars or line) with a hidden table for screen readers. No chart library |
| Tests | Vitest, Testing Library, Playwright |

No Redux or Zustand: server data lives in TanStack Query, filters live in the URL, and the rest is local state. Exact versions are fixed when the project is created, after checking they work together.

## 2. One app, shared packages

The full tree is in `STRUCTURE.md`.

**How one app serves two roles**
- One sign-in page. A super admin lands on `/admin`, a business owner on `/dashboard`.
- Both use the same layout, with a different menu for each role.
- The server checks the role before sending any page. A business owner who types an `/admin` address sees "Page not found".
- Each page loads only its own code, so admin screens don't slow down the business owner.

**Why a mock API:** the app makes real network calls, so loading, errors, caching and permissions are tested properly. When NestJS is ready, only the API address changes. It checks permissions and read-only state, as the real one will.

## 3. FSD inside the app

The full tree is in `STRUCTURE.md`.

`_app` and `_pages` have an underscore because Next.js already uses the names `app` and `pages`. This is FSD's own advice for Next.js.

Rules:
1. A layer imports only from layers below it: `_app → _pages → widgets → features → entities → shared`.
2. Slices in the same layer don't import each other.
3. Other code imports a slice only through its `index.ts`. Server-only code is exported from `index.server.ts`.
4. Start code in the page that uses it. Move it down to a feature or widget only when a second page needs it.
5. Folders inside a slice: `ui`, `model`, `api`, `lib`, `config`.
6. No business rules in components. They belong in `packages/domain`, so the API can use the same ones.

## 4. Server or client rendering

Dashboards are private, so search engines don't matter. The aim is a fast first screen and quick actions.

| Part | Rendered | Why |
|---|---|---|
| Layout, menu, session, permissions | Server | Correct menu at once, no flash |
| First data of a page | Server starts the request and streams it | Skeleton shows at once, data follows |
| Tables, calendar, inbox, forms, charts | Client | Interactive |
| Calendar, charts, document editor code | Loaded only on their pages | Smaller first download |
| Customer quote and payment pages | Server, never cached, hidden from search engines | Opened once from a phone |

Rules:
- Server Components only **prefetch** for TanStack Query. They don't also display that data, or the two copies could disagree.
- Each card or table has its own `<Suspense>` boundary, so a slow one does not hold up the page.
- Private data never goes into a shared Next.js cache. Only public data may, such as the country list.
- A new query client is made for every server request, so one user never sees another's data.
- Changes go to the API through TanStack mutations, not Server Actions, because the API is NestJS.

## 5. Caching

| Data | Counts as fresh for |
|---|---|
| Countries, industries, plan features | 1 hour |
| Services, team, settings | 5 minutes |
| Customers, quotes, reports | 1 minute |
| Jobs, calendar, invoices | 30 seconds, and refreshed when the user returns to the tab |
| Inbox, notifications | Refreshed every few seconds until live updates exist |
| Free time slots | Never reused. Checked again when booking |

- Each entity has one query file (`queryOptions`: key, request and fresh time together), so a change refreshes exactly the right screens.
- Opening a record shows the list data at once while details load. Links prefetch on hover.
- Changing page or filter keeps the old rows visible until the new ones arrive.
- **Instant update** (show first, confirm later, undo on failure) only for small things such as a checklist tick, a tag or a note.
- **Never instant** for money, bookings, approvals or sending messages. Those wait for the server.
- The cache is cleared on sign-out and when "view as owner" starts or stops.

## 6. Roles

- Today: `super_admin` and `owner`. Code checks `can('invoice.issue')`, never a role name.
- The session gives the list of permissions. The menu, pages and buttons all read it.
- Checks: `proxy.ts` (has a session cookie?), then the server next to the page data (right role and permission?), then the button (allowed to act?). The API decides in the end.
- The server check is one function, `requirePermission()`. Every page calls it. It is not in the layout, because Next.js does not run a layout again on every page change.
- The menu is one list. Each item has its permission, so the list filters itself for any role.
- Permission, plan and account state are separate questions: may this person, does the plan include it, is the account read-only.
- A manager or support role later means one new permission list, with no screen changes.

## 7. States every screen must have

| State | What the user sees |
|---|---|
| First load | Shimmer skeleton in the same shape as the real content, so nothing jumps |
| Refreshing | Old data stays, with a thin progress line |
| Empty, first time | Short explanation and the main action |
| No results | "Clear filters" |
| Error | What happened and "Try again". Only that card fails, not the whole page |
| Not allowed, not in plan, read-only | Clear reason and next step |
| Not found | Link back to the list |
| Saving | Button shows progress and can't be pressed twice |
| Someone else edited it | Reload or compare |
| Offline | Message at the top; retries when back online |

Shimmer stops for people who turned off motion on their device.

## 8. Reuse: how we write little code

Almost every screen is one of four templates. A new screen is mostly a short configuration, not new components.

| Template | Used for | A page supplies |
|---|---|---|
| `ListPage` | Jobs, customers, invoices, businesses, audit log ... | Columns, filters, views, query, row actions |
| `DetailsPage` | Job, customer, invoice, business ... | Title, status, actions, tabs, side cards |
| `SettingsPage` | Settings, services, plans, templates | Sections, Zod schema |
| `DashboardPage` | Both overviews, reports | Cards and charts |

Screens with a special layout (calendar, inbox, quote and invoice editor, onboarding) use the same parts inside their own layout.

Each shared part exists once, in `packages/ui`:

| Part | Handles |
|---|---|
| `DataTable` | Sorting, paging, selection, bulk bar, density, phone layout, skeleton, empty, no results, error |
| `FilterBar` | Search, filter pills, "Clear all", saved in the URL |
| `FormDialog`, `FormField` | Validation, errors, saving state, unsaved-changes warning |
| `ConfirmDialog` | Normal, dangerous, with a reason, with a typed name |
| `QueryState` | Chooses between skeleton, error, empty and content for any query |
| `StatusBadge` | One map per entity: status to words, colour |
| `PageHeader`, `StatCard`, `DetailsList`, `Timeline`, `PhotoGallery`, `MoneyText`, `DateText` | Display |

Rules:
1. Look in `packages/ui` first, then shadcn. Build a new component only if neither has it.
2. Add a variant to an existing component before making a similar one.
3. Shared parts know nothing about jobs or invoices. They get data and labels from outside.
4. Don't share too early: two uses that only look alike stay separate.
5. A shared part is for both roles. Role differences come from permissions and configuration.
6. A component file over about 200 lines is a sign to split it.

## 9. UI rules

| Part | Rule |
|---|---|
| Buttons | One solid button per page. Label says what happens ("Send invoice", not "OK"). Icon-only buttons have a tooltip |
| Search | Waits for a short pause in typing, has a clear button, opens with `/` |
| Filters | Pill shows its value and clears on its own. "Clear all" when any is on |
| Tables | The row opens the record. Numbers align to the end. More than 2 row actions go in a menu |
| Skeleton | Only for content, in the same shape. Never for buttons, menus or dialogs |
| Refreshing | Old rows stay, with a thin line at the top |
| Empty | Replaces the whole table. Says what to do next, with one main action |
| Confirmation | Only for serious actions. Names the item and the result. Dangerous: focus starts on the safe button. Deleting an account: type its name |
| Undo | Better than a confirmation when the action can be reversed |
| Toasts | Top on phones, bottom corner on larger screens so they never cover the page buttons. Newest first, at most 3. Success closes after 5 seconds. Errors and toasts with a button stay |
| Forms | Error under the field, saying how to fix it. Focus goes to the first error. Typed text is never lost |
| Details page | Title, status and main action at the top. Progress, then tabs, then facts at the side |
| Phone | Tables become cards. Main touch targets are 44 px, small ones at least 36 px |
| Keyboard | Everything works without a mouse. `Ctrl K` goes anywhere |

Theme: navy `#0b1f33`, teal `#0f766e`, IBM Plex Sans and IBM Plex Sans Arabic, spacing in steps of 4. Only logical spacing (`ms-`, `pe-`), so Arabic needs no second design.

## 10. Quality limits

Checked automatically on every change:

| Check | Limit |
|---|---|
| Main content visible (LCP) | under 2.5 s on an average phone |
| Response to a tap (INP) | under 200 ms |
| Layout movement (CLS) | under 0.1 |
| First JavaScript per page | under 200 KB compressed; heavier pages need a reason |
| Accessibility | WCAG 2.1 AA, keyboard and screen reader |
| Code | Types, lint, FSD rules, tests and build all pass |
| Text | No missing English or Arabic message |

Long lists are paged by the server.

## 11. Build order

One continuous build. Each step is finished and checked before the next one starts.

| Step | Work | Done when |
|---|---|---|
| F1 | Project, packages, lint, tests, theme, languages | The app starts in English and Arabic |
| F2 | Shared components, the four page templates and all states | Component page matches the UI kit in both languages |
| F3 | Contracts, rules, sample data, mock API, query setup, sign-in, permissions, layouts | Both roles can sign in and get their own menu; neither can open the other's pages |
| F4 | Business, daily work: dashboard, calendar, customers, leads, jobs, photos, approval | Lead to approved job works |
| F5 | Business, money: services, quotes, invoices, payments, customer pages | Quote to paid invoice works |
| F6 | Business, the rest: inbox, AI assistant, marketing, reports, team, settings, onboarding, help | Every prototype page exists |
| F7 | Super admin: all pages, view as owner | Every prototype page exists |
| F8 | Full test of BD-E and SA-E cases, speed, accessibility, Arabic, security review | No serious problem is open; ready to show the client |

Backend work starts after F8, following `PLAN.md`. NestJS replaces the mock API one module at a time.

## 12. Not included

Real WhatsApp, Claude, Stripe and Tap connections, the database, extra work on site (D-54), and the technician mobile app. The demo uses simulated ones. The technician phone preview stays as a demo page only.
