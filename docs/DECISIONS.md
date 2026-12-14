# Decisions

These override `REQUIREMENTS.md` where they differ.

- **Confirmed**: the user agreed.
- **Default**: proposed and not yet confirmed. Build to it, but keep it easy to change.

## Confirmed

| ID | Decision | Date |
|---|---|---|
| D-01 | Stack: Next.js, NestJS, Neon PostgreSQL. Flutter for the later technician app | 2026-12-11 |
| D-02 | Build the super-admin and business dashboards first | 2026-12-11 |
| D-03 | One role per dashboard for now: `super_admin` and `owner`. The design must let us add roles easily. This replaces the earlier idea of including a support role now | 2026-12-11 |
| D-04 | A trial that ends without payment becomes read-only until the owner picks a plan | 2026-12-11 |
| D-05 | MRR and ARR are reported in USD | 2026-12-11 |
| D-06 | While suspended, today's jobs can be finished and existing payment links still work. Everything else is read-only | 2026-12-11 |
| D-07 | Platform announcements come later | 2026-12-11 |
| D-08 | Design first: make each dashboard screen as a Claude artifact with sample data, show the client, and get approval screen by screen. No application code until the designs are approved | 2026-12-11 |
| D-09 | The AI receptionist uses the Claude API, and WhatsApp uses Meta's official WhatsApp Cloud API. Each business connects its own number | 2026-12-11 |
| D-10 | The AI assistant can also be embedded on the business's own website to answer visitors and capture leads. **This adds to the spec**, where website chat is out of scope (§21) | 2026-12-11 |
| D-11 | Technicians will use a mobile app. Details to be discussed; not part of the dashboard designs yet | 2026-12-11 |
| D-12 | Mockup images and logo are not available. We create the design ourselves as artifacts, with a text logo for now | 2026-12-11 |
| D-13 | After the designs are approved, the client demo is a complete, clickable, production-quality Next.js frontend with dummy data, before any backend | 2026-12-11 |
| D-14 | Frontend uses shadcn/ui and Tailwind with clean, reusable components | 2026-12-11 |
| D-15 | Two languages now, English and Arabic. Adding another must only need a new translation file | 2026-12-11 |
| D-47 | Job flow: the technician arrives, starts, uploads photos of the finished work, and marks the job done. The owner checks the photos and then releases the payment link to the customer on WhatsApp. **This adds to the spec**: a done job waits in "Check photos" until the owner approves it, and the customer is never asked to pay before that | 2026-12-11 |
| D-54 | **Later, not now:** the technician can add extra work or parts on site, and the owner approves the price | 2026-12-11 |
| D-62 | Data requests use the built-in `fetch` through one API client, with TanStack Query on top. No axios | 2026-12-11 |
| D-63 | Every form is checked with Zod, with the same rules as the API. Dropdowns and date pickers are always our own components, never the browser's | 2026-12-11 |
| D-64 | Sign in and sign up: Google, or email and password. Two columns: designed banner at the start side (left in English), form at the other | 2026-12-11 |
| D-65 | Icons come from **Iconsax**. Only its line and filled styles, and only the icons we use, are built into `packages/ui` (`pnpm --filter @serdeo/ui icons`) | 2026-12-11 |
| D-55 | One web app for both dashboards. After sign-in, the role decides which menu, pages and actions the user gets. Replaces D-41 | 2026-12-11 |

## Defaults: product

| ID | Default | Spec |
|---|---|---|
| D-20 | Starter gets email notifications only. Sharing a job through the owner's own WhatsApp works on every plan | Q2, §17 |
| D-21 | Owner MFA is required at first payment connection or 7 days after sign-up, whichever is first. Super-admin MFA is always required | ONB-01, SEC-02 |
| D-22 | When a job with a deposit is cancelled, the owner chooses each time: refund or keep as credit | not covered |
| D-23 | Trials get Pro AI features with a small credit limit | not covered |
| D-24 | Invoices also have `draft` and `void` states. The number is assigned on issue | §6.5, INV-08 |
| D-25 | The availability engine also checks required technician skills | CAL-04, SVC-02 |
| D-26 | Owner push alerts are browser notifications, as owners have no mobile app | AUTO-04 |
| D-27 | WhatsApp usage is counted per message and category, not per conversation, to match Meta's billing | CRED-04 |
| D-28 | A subscription keeps a copy of its price and limits. Plan edits affect new subscribers only | PRICE-02 |
| D-29 | Country and currency lock once a business has a subscription or an issued invoice | not covered |
| D-30 | One AI assistant serves both WhatsApp and the website: same instructions, tools, credits and inbox. Each conversation stores its channel | D-10 |
| D-31 | The website assistant asks for name and phone before it books or creates a lead. An unverified visitor never sees existing customer, booking or invoice data | D-10, AI-08 |
| D-33 | WhatsApp setup: Serdeo has one Meta app as a Tech Provider. Each owner connects their own number through Embedded Signup and adds their own card in Meta, so Meta bills them directly. Owners never handle API keys | WA-01, Q15 |
| D-34 | Show owners their WhatsApp message use. Since 1 October 2026 Meta also charges for service replies, so AI replies on WhatsApp can cost the owner a Meta fee as well as an AI credit. Recheck Meta's rates before launch | CRED-04 |
| D-32 | The website assistant is in the Pro AI plan, like the WhatsApp receptionist | D-10 |

When managers are added: they can launch campaigns, with an owner-only setting.

## Defaults: technical

| ID | Default | Why |
|---|---|---|
| D-40 | pnpm + Turborepo monorepo | Shared types, UI and translations |
| D-41 | Replaced by D-55 | |
| D-42 | Drizzle ORM with SQL migrations | Row-level security and exclusion constraints need real SQL |
| D-43 | `pg-boss` job queue on PostgreSQL | No Redis to buy, and jobs are saved in the same transaction as data |
| D-44 | Server-side sessions in PostgreSQL, Argon2id passwords, TOTP MFA | Sessions can be revoked immediately |
| D-45 | Neon branches for development and tests | Docker is not installed on the dev machine |
| D-46 | Zod schemas shared by the API and the web apps | One definition for validation and types |

## Defaults: visit and photos (details of D-47)

| ID | Default | Why |
|---|---|---|
| D-48 | At least 1 photo of the finished work and a full checklist are required before the technician can mark the job done. Photos before work are optional. Maximum 10 per job | Proof of work without slowing the technician down |
| D-49 | The owner can send the job back to the technician with a reason. The customer is not told | Fix problems before asking for money |
| D-50 | The office can finish a job without photos, with a reason in the audit log | The technician may have no phone or signal |
| D-51 | Approving issues the invoice and sends the link in one step. The owner can include the photos | One action, no forgotten invoices |
| D-52 | If the business WhatsApp is not connected or not in the plan, the owner sends the message from their own WhatsApp or by email | The flow works on every plan |
| D-53 | No link is sent while card payments are disconnected | The customer could not pay |

## Defaults: frontend

| ID | Default | Why |
|---|---|---|
| D-56 | shadcn/ui on Base UI, with its own Toast | shadcn's current default. Starting on the old base would mean moving later |
| D-57 | Four page templates and one shared version of each component (`FRONTEND.md` section 8) | Less code, same behaviour on every screen |
| D-58 | Role checks sit next to each page's data, not in layouts | Next.js advice: layouts do not run again on every page change |
| D-59 | No Next.js shared page cache (`cacheComponents`) | Every page is private and depends on the signed-in user and language |
| D-60 | **Confirmed by the user 2026-12-11.** Super admins sign in with email, password and a second step only. Google is for business owners | A stolen Google account must not open the whole platform |
| D-61 | New package releases wait three days before we install them | Protects against hacked releases |
| D-66 | No TanStack Table. Our own `DataTable` draws, the API sorts, filters and pages | One small component is enough when the server does the work |
| D-67 | The sample-data API keeps a separate copy of the data for each sign-in | Demo viewers and tests never disturb each other |
| D-68 | The browser calls only `/api/*` on the app's own address; `proxy.ts` passes it on to `API_URL` | The session cookie stays first-party and httpOnly, and the API address is not fixed at build time |
| D-69 | The page reads plan features from `session.features`; locked pages show `PlanNeeded`. The API also refuses | One source for what a plan includes, enforced on the server |
| D-70 | Quotes and invoices keep their own tax rate and business details when saved | Changing settings never changes an issued document (rule 6) |
| D-71 | "View as owner" needs a reason and the sign-in code, is read-only, ends after the time set in platform settings, and is written to the audit log | Staff can help an owner without being able to change their data |
| D-72 | Every super-admin change (plan, trial, credits, prices, staff) asks for a reason and writes an audit entry | Rule 8; the audit log shows who did what and why |
| D-73 | The last active admin who has signed in cannot be turned off | The platform can never be left without an admin |
| D-74 | After sign-up the owner goes through 4 set-up steps (business, services, hours, areas). Only the first is required; each step is saved by itself, and a checklist on Home stays until all 7 items are done | ONB-04: steps can be skipped and resumed |
| D-75 | Choosing a trade suggests its typical services in English and Arabic. A service that keeps its template name keeps both languages | ONB-03, and Arabic customers see Arabic names |
| D-76 | Customer import: the API checks every row twice (check, then import) and never trusts the first answer. A phone number without a country code gets the business country code. Same phone means the same customer: skip or update, and an empty cell never wipes saved data. Imported customers never get marketing until they agree | BD-E17, BD-E18, CRM-07, consent rules |
| D-77 | Notifications carry only a kind, a record ID and a name. The app builds the text and the link itself, never from a link sent by the API. They are checked every 30 seconds | No unsafe links from the server, the text is always in the reader's language, and real-time push can come later without changing the screens |
| D-78 | The search menu (Ctrl+K or ⌘K) is our own small dialog, with no new library. The API searches only the kinds of record the person may see, and actions show only with permission | One less dependency; rule 1 (the server decides what is found) |
| D-79 | Leads board: drag a card on a computer, or use the menu on every card (phones, keyboards, screen readers). No drag library. A move shows at once and goes back if the server refuses it | Works on touch screens and for everyone, with no new dependency |
| D-80 | Moving a lead to Lost always asks for a reason: a suggested one (saved as a key, so it reads in both languages) or the owner's own words. The suggested list is fixed for now; the business can edit it later in settings | LEAD-05 |
| D-81 | Converting a lead: "Make a customer" only links it; "Write a quote" moves it to Quote sent; "Book a job" wins it. The same phone number is always the same customer | LEAD-04, no duplicate customers |
| D-82 | Won and Lost columns show the newest 20; the rest are in the list view. Open columns show everything | The board stays fast as old leads pile up |
| D-83 | Security review 2026-12-12. The real API must: refuse every change (signed in or not) without the `x-serdeo-client: web` header and a JSON body; trust `X-Forwarded-*` only from the web tier; use the cookie `__Host-session` (Secure, HttpOnly, SameSite=Lax, Path=/). The web app checks where a link from the API points before using it, sends demo accounts only when `DEMO=1`, and the `/api` pass-through can only reach `API_URL` | Stops sign-in forgery from other websites, faked IP addresses and redirects to other sites. The sample API follows the first rule; it keeps a plain `session` cookie because it runs over http |
| D-84 | Maps provider is Mapbox (answers Q21, chosen by the user 2026-12-14). The web app uses `mapbox-gl`; the public token comes from `MAPBOX_TOKEN` on the server at run time and is never in the repo. With no token, or if the map fails, the page shows a "map not available" card and the list still works | One provider for the live map, address search and the technician app later |
| D-85 | Live tracking (GPS-03, GPS-06): the owner sees the team on a map at `/tracking` and on the job page while the job is on the way or in progress. Permission `tracking.view`. The page asks again every 10 seconds; a live connection can replace this later without changing the screens. Location is shown only while a technician is on duty | Owner sees arrivals now; the customer tracking link in the mobile app (TECH-06) reuses the same data later |
| D-86 | A header bar on both dashboards from tablet up: search, language, theme, notifications and the account menu. The side menu holds only pages. On phones the theme is in the Home header and the More menu | One place for tools on every page, the same for owner and super admin |
| D-87 | Dark mode: light, dark or same as device, saved in a cookie that the server reads, so the first paint has the right colours. Every colour is one CSS variable with a light and a dark value (`light-dark()`); status colours are named (`bg-amber-soft`, `text-amber-ink`), never hex in components. Every page is checked for contrast in dark mode too | No flash of the wrong theme, and new screens get dark mode for free |

## Waiting on the client

| Item | Blocks |
|---|---|
| Serdeo's company country (Q10) | Stripe Billing and Connect, phase 4 |
| How businesses connect Tap (Q12) | Tap payments, phase 4 |
| Meta business verification and Tech Provider (Q13) | WhatsApp, phase 6. Apply now |
| Logo, colours, fonts, original mockup files (Q24) | Final design system. Start with navy and teal |
| Prices per country, trial length, AI credit amounts (Q5) | Launch only. Use placeholder data |
