# Progress

Update at the end of every work session. Keep it short.

**Current phase:** Frontend build, step F1 done (`FRONTEND.md`, section 11)
**Last updated:** 2026-12-11
**Next task:** sign-in and sign-up pages (D-64), then the rest of F2 (shared components) and F3 (mock API, permissions, layouts). The Jobs list and details pages come first after that, as the pattern for all others

## Phases

- [ ] 0 Preparation
- [ ] 1 Foundation
- [ ] 2 Business setup
- [ ] 3 Customers and work
- [ ] 4 Money
- [ ] 5 Super-admin dashboard
- [ ] 6 WhatsApp, AI, marketing, reports
- [ ] 7 Production readiness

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
