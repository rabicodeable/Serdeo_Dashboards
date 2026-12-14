# Progress

Update at the end of every work session. Keep it short.

**Current phase:** Frontend build. F1 to F3 done, F4 and F5 in progress (`FRONTEND.md`, section 11)
**Last updated:** 2026-12-11
**Next task:** waiting on the client (see Waiting on the client in DECISIONS), then connect the real NestJS API. Possible speed work: make the shared JavaScript smaller (350–430 KB zipped per page today)

## Phases

- [ ] 0 Preparation
- [ ] 1 Foundation
- [ ] 2 Business setup
- [ ] 3 Customers and work
- [ ] 4 Money
- [ ] 5 Super-admin dashboard
- [ ] 6 WhatsApp, AI, marketing, reports
- [ ] 7 Production readiness

## Frontend pages

Done means: English and Arabic, phone, tablet and computer, loading, empty and error states, browser tests.

| Dashboard | Done | To do |
|---|---|---|
| Sign-in | Sign in, sign up, code, forgot and reset password. Google is simulated | Real Google client ID |
| Business | Home, Calendar, Jobs, Job, New job, Move job, Customers, Customer, Quotes, Invoices, Payments, public quote and payment page, Services, Team, Leads, Settings, Inbox, AI assistant, Marketing, Reports, Help, Set-up steps, Import customers, Notifications, Search menu, Leads board, Live tracking (map page and job card) | – |
| Super admin | Overview, Businesses, Business details (plan, trial, credits, notes, view as owner), Subscriptions, Billing (prices, plans, coupons), Usage, Integrations, Marketing, Support and ticket, System health, Settings (rules, team, audit log) | Nothing for this scope |

## Design approval

| Screen | Link | Status |
|---|---|---|
| Super admin: Overview (style reference) | https://claude.ai/artifact/8pGvrV3BUokv5rkbYEBkL4 | Style approved 2026-12-11 |
| Business dashboard, full clickable prototype | https://claude.ai/artifact/8JwVtimDWxRSpRcW6KYPdi (source: `design/prototype/business`) | Ready for review |
| Super-admin dashboard, full clickable prototype | https://claude.ai/artifact/VMjBrvJ2as4hHaVvTSRzr4 (source: `design/prototype/admin`) | Ready for review |
| UI kit: list page, details page, every component and state | https://claude.ai/artifact/QafgyEnZN3HhRYNbNUET8R (source: `design/prototype/kit`) | Approved 2026-12-11. Newest look: the two dashboards above still show the older component style |

Both prototypes share `design/prototype/shared` (tokens and components). They are design references, not application code.

To change one: edit the source, run `node design/prototype/build.js`, then republish the files in `design/prototype/dist/<app>` to the same link.

Still sample or simulated: prices, payments, WhatsApp sending, AI replies, exports and PDFs. The Arabic text needs a native speaker to review it.

## Blocked

| Item | Waiting for |
|---|---|
| Stripe | Serdeo's company country (Q10) |
| Tap | Onboarding method (Q12) |
| WhatsApp | Meta verification (Q13) |
| Final design | Logo, colours, fonts, mockup files (Q24) |

## Log

| Date | Done |
|---|---|
| 2026-12-11 | Spec copied into the project. Plan, architecture, decisions and feature documents written. No code yet |
| 2026-12-11 | Both dashboards built as clickable prototypes (English, Arabic, desktop, tablet, phone) and published for review |
| 2026-12-11 | Business prototype: technician phone preview, job photos, owner check, payment link on WhatsApp, customer payment (D-47 to D-53) |
| 2026-12-11 | UI kit published. Frontend plan updated after research: page templates, reuse rules, UI rules (D-56 to D-58) |
| 2026-12-11 | F1: project, theme, English and Arabic, security headers, form checks, own dropdown and date picker, lint and folder rules, unit and browser tests |
| 2026-12-11 | F2 and F3: shared components, Iconsax, sample-data API, permissions, app menu and phone tab bar, sign-in pages, Home, Jobs, super-admin Overview and Businesses. 76 browser tests |
| 2026-12-11 | Calendar, moving a job, Customers, Quotes, Invoices, Payments, document editor, the page a customer opens from a link. 128 browser tests |
| 2026-12-11 | Services, Team, Leads, Settings, Inbox, AI assistant, Marketing, Reports, Help. Plan features lock pages (`session.features`). Quotes and invoices keep their own tax rate and business details. 260 browser tests |
| 2026-12-12 | All super-admin pages. View as owner is read-only and audited. 248 browser tests on the changed pages, 9 sample-API tests |
| 2026-12-12 | Set-up steps after sign-up (trade templates, hours, areas), set-up checklist on Home, customer import from CSV. 274 browser tests on the changed pages, 11 sample-API tests |
| 2026-12-12 | Notifications (bell, page, unread counts on the menu) and a search menu (Ctrl+K) on every page. 13 sample-API tests |
| 2026-12-12 | Leads board: columns by status, drag or menu to move, lost reason, one-step convert to customer, quote or job, follow-up notes and due follow-ups on Home. 15 sample-API tests |
| 2026-12-12 | Final check. 374 browser tests pass on computer and phone, in English and Arabic, with accessibility checks on every page and on open windows and menus. Security review fixes (D-83). Speed on a slow phone: main content in about 1.3 s |
| 2026-12-14 | Live tracking with Mapbox: map page with the team list, live map card on a job that is on the way or in progress, Tracking in the menu. Needs `MAPBOX_TOKEN` in `apps/web/.env.local` to show the map (D-84, D-85). 19 sample-API tests |
| 2026-12-14 | Header bar on both dashboards (search, language, theme, notifications, account) and dark mode across the whole app (D-86, D-87). Accessibility checks now also run every page in dark mode |
