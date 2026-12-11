# Serdeo

Multi-tenant platform for service businesses (plumbing, HVAC, cleaning and similar): bookings, CRM, jobs, quotes, invoices, payments, WhatsApp, AI receptionist, marketing. Markets: US, CA, UK, AU and six Gulf countries. English and Arabic (RTL).

## Current scope
Two dashboards, one login role each:
- **Super-admin dashboard**: role `super_admin` (Serdeo staff)
- **Business dashboard**: role `owner` (business owner)

Manager, technician and support logins come later. The technician app, booking widget and marketing website are not in the current scope.

## Read before working
| File | Read it when |
|---|---|
| `docs/PROGRESS.md` | Start of every session: current phase and next task |
| `docs/PLAN.md` | Choosing or starting a task; lists the skills for each phase |
| `docs/DECISIONS.md` | Before any product or technical choice. It overrides the spec |
| `docs/ARCHITECTURE.md` | Before touching auth, database, permissions, money or webhooks |
| `docs/FRONTEND.md` | Before any web app work: rendering, caching, reuse and UI rules |
| `docs/STRUCTURE.md` | Before creating a file or folder |
| `docs/features/super-admin.md` | Working on the super-admin dashboard |
| `docs/features/business-dashboard.md` | Working on the business dashboard |
| `docs/REQUIREMENTS.md` | Full spec. Large: search it by requirement ID (e.g. `CAL-04`), don't read it whole |

If documents disagree: DECISIONS, then ARCHITECTURE, then feature docs, then REQUIREMENTS.

## Stack
Next.js, NestJS, Neon (PostgreSQL), TypeScript, Tailwind, shadcn/ui. pnpm monorepo. Flutter later for technicians.

## Rules that must never be broken
1. **Permissions, not role names.** Code checks `can('invoice.issue')`, never `role === 'owner'`. The server enforces it; the UI only hides things.
2. **Tenant isolation.** Every tenant table has `business_id` and row-level security. The API never connects as the Neon owner role. The business ID comes from the session, never from the request.
3. **Money** is integer minor units plus a currency code. Never floats. KWD, BHD and OMR have 3 decimals.
4. **Payment state** changes only from verified provider events, or a recorded manual payment.
5. **One availability engine.** Every booking goes through it. Never write a second slot calculation.
6. **Issued invoices are immutable.** Correct them by void and reissue.
7. **Plan features are data**, read through the entitlement service. No `plan === 'pro'` in code.
8. **Audit** every privileged action in the same transaction as the change.
9. **No hard-coded UI text.** Every string has English and Arabic. Use logical CSS (`ms-`, `pe-`), not left/right.
10. **Secrets** never go in the repo, logs or API responses.

## Finishing a task
Follow the task loop and definition of done in `docs/PLAN.md`, then update `docs/PROGRESS.md`. Record new decisions in `docs/DECISIONS.md`.

## Commands
```
pnpm install
pnpm dev       # app on http://localhost:3000, sample-data API on port 4000
pnpm check     # format, lint, folder rules, types, unit tests
pnpm build
pnpm e2e       # browser tests, needs Chrome
```
First time: copy `apps/web/.env.example` to `apps/web/.env.local` and set `DEMO=1` there to see the demo sign-in buttons.
Demo sign-in: buttons on the sign-in page. Every code is `123456`.
Add a shadcn component: `cd packages/ui`, then `pnpm dlx shadcn@latest add <name>`.
