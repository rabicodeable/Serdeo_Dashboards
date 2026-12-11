# Build plan: super-admin and business dashboards

Build order, not dates. A phase starts when the previous phase's exit check passes. Track status in `PROGRESS.md`.

## How to do every task

1. **Read:** the task here, its rows in the feature doc, and its spec IDs in `REQUIREMENTS.md`.
2. **Plan:** for anything touching several modules, use plan mode first.
3. **Design:** for new screens, agree the layout and all states before code.
4. **Build in this order:** domain logic and tests, migration and security policy, API and tests, then screen in English and Arabic.
5. **Check it running:** `run`.
6. **Review:** `code-review`, then `simplify`. Add `security-review` for sign-in, permissions, money, webhooks, uploads or AI.
7. **Record:** update `PROGRESS.md`, and `DECISIONS.md` if a choice was made.

### Definition of done
- Tests pass, including the task's edge cases (`SA-Exx`, `BD-Exx`)
- Works in English and Arabic, right to left, desktop and phone
- Permission, plan and read-only checks happen on the server
- Tenant isolation test covers every new table and endpoint
- Privileged actions are audited
- Loading, empty, error and locked states exist
- No open high-severity review findings

## Skills

| Skill | Use it for | When |
|---|---|---|
| `design:design-system` | Colours, type, components, right-to-left rules | Phase 1, then as it grows |
| `design:design-critique` | Reviewing a screen before and after building | Each new main screen |
| `design:ux-copy` | Labels, errors, empty states, emails | Each screen |
| `design:accessibility-review` | Keyboard, contrast, labels | End of each phase |
| `ui-doctor:ui-doctor` | Fixing a running screen without changing its style | When a screen looks or behaves wrong |
| `dataviz` | Every chart and number card | Phases 3, 5, 6, before any chart code |
| `claude-api` | AI receptionist and drafting | Phase 6, before any AI code |
| `run` | Seeing a change work in the real app | Every task |
| `code-review` | Finding bugs | Every task |
| `simplify` | Removing duplication | After review |
| `security-review` | Reviewing a sensitive change | Sensitive tasks |
| `security-audit:security-audit` | Whole-system security review | End of phases 1, 4 and 7 |
| `logic-gap-audit:logic-gap-audit` | Finding missing or half-finished parts | End of each phase |
| `humanizer:humanizer` | Customer emails and templates | Phases 4 and 6 |
| `anthropic-skills:xlsx` | Cost and pricing sheets | When needed |

`/ship` can open and follow a pull request, but only when a person types it. The CockroachDB and Fastly skills don't apply to this stack. Skills depend on what each developer has installed; if one is missing, do that check by hand.

---

## Phase 0: Preparation

| # | Task |
|---|---|
| 0.1 | Client answers the "Waiting on the client" list in `DECISIONS.md` |
| 0.2 | Apply for Meta verification, and Stripe and Tap accounts |
| 0.3 | Confirm or change the defaults in `DECISIONS.md` |
| 0.4 | Create accounts: GitHub repository, Neon, Sentry, email provider, file storage |
| 0.5 | Collect the three mockups, logo, colours and fonts in `docs/design/` |

**Exit:** GitHub and Neon are ready, and D-40 to D-46 are agreed. The rest continues in parallel.

## Phase 1: Foundation

| # | Task | Main points |
|---|---|---|
| 1.1 | Monorepo | Git, apps and packages, lint, types, tests, environment validation, commands in `CLAUDE.md` |
| 1.2 | CI | All checks on every pull request, temporary Neon branch |
| 1.3 | Database base | Roles created by SQL, security policies, `withTenant`, startup safety check, isolation test harness |
| 1.4 | Access | Permission keys, two roles, deny by default, route coverage test |
| 1.5 | Sign-in | Sign-up, verification, sessions, reset, MFA, recovery codes, rate limits |
| 1.6 | First super admin | Created by a one-time command, never a public sign-up |
| 1.7 | Audit and activity | Audit log, activity events |
| 1.8 | Jobs, email, files | Queue, worker, email adapter, private uploads with signed URLs |
| 1.9 | Languages | English and Arabic, right to left, date, number and currency formats |
| 1.10 | Design system and shells | Tokens, core components, both dashboard layouts and menus |
| 1.11 | Monitoring and staging | Sentry, safe logs, staging deployment |

**Skills:** design-system, ux-copy, security-review, security-audit, accessibility-review.
**Exit:** an owner and a super admin can each sign in to their own dashboard in both languages; neither can open the other's pages or use the other's API; the isolation and route tests pass; staging works.

## Phase 2: Business setup

| # | Task | Spec |
|---|---|---|
| 2.1 | Plan, price and feature tables with placeholder data; entitlement service; access-mode guard | PLAN-01 to 04 |
| 2.2 | Business profile and trial start | ONB-02, ONB-07 |
| 2.3 | Services, add-ons, industry templates | SVC-01 to 04, ONB-03 |
| 2.4 | Hours, holidays, service areas, booking rules | SET-02 |
| 2.5 | Taxes and document settings | SET-03, SET-04, TAX-01 |
| 2.6 | Employees without login | TEAM-01, 03, 04 |
| 2.7 | Onboarding wizard and checklist, resumable | ONB-04 to 06 |
| 2.8 | Super admin: businesses list and basic detail | SA-02 |

**Exit:** a new business finishes setup in English or Arabic and appears in the super-admin list.

## Phase 3: Customers and work

| # | Task | Spec |
|---|---|---|
| 3.1 | CRM, profile, timeline, consent records | CRM-01 to 04, 07, 08, COMP-01 |
| 3.2 | Import and export | CRM-05, 06 |
| 3.3 | Leads and conversion | LEAD-01 to 05 |
| 3.4 | **Availability engine and reservations** with a concurrency test | CAL-04 to 06, 10 |
| 3.5 | Jobs and status rules | JOB-01 to 06 |
| 3.6 | Calendar and dispatch board | CAL-01 to 03, 07, 08 |
| 3.7 | Repeating jobs | REC-01 to 06 |
| 3.8 | Basic dashboard, search, in-app notifications | DASH-01 to 06, 08 to 12 |

**Skills:** plan mode for 3.4, design-critique for the calendar, dataviz for 3.8.
**Exit:** lead to completed job works; BD-E01 to BD-E08 that apply pass; availability answers within 300 ms on large test data.

## Phase 4: Money

| # | Task | Spec |
|---|---|---|
| 4.1 | Money and tax library | DATA-03, TAX-01 |
| 4.2 | Quotes, revisions, English and Arabic PDF | QUO-01 to 07 |
| 4.3 | Public quote approval page with signed links | QUO-03 |
| 4.4 | Invoices, numbering, void, Saudi QR | INV-01 to 08, TAX-02, 03 |
| 4.5 | Webhook pipeline | INT-01, 02 |
| 4.6 | Stripe Connect and public payment page | PAY-01, 03 to 07 |
| 4.7 | Tap payments (needs Q12) | PAY-02 |
| 4.8 | Payments page, manual payments, email reminders | PAY-08, INV-05, INV-07 |
| 4.9 | Serdeo subscriptions | SUB-01 to 08 |

The small public pages are included because quotes and payments can't work without them.

**Skills:** security-review on every task, security-audit at the end, humanizer for emails.
**Exit:** quote to paid invoice works with a test card; duplicate and out-of-order events are safe; trial, payment, failure, suspension and recovery all work. If Q10 or Q12 is open, do 4.1 to 4.5 and the manual payment part of 4.8, then move on.

## Phase 5: Super-admin dashboard, complete

| # | Task | Spec |
|---|---|---|
| 5.1 | Plan, price, feature, trial and coupon editors with Stripe sync | SA-04, PRICE-01 to 04 |
| 5.2 | Business actions: plan, trial, suspend, limits, credits | SA-02 |
| 5.3 | View as a business | SA-02 |
| 5.4 | Subscriptions, churn, trial conversion, failed payments | SA-03 |
| 5.5 | Daily metrics and Overview | SA-01 |
| 5.6 | Support tickets on both dashboards | SA-08 |
| 5.7 | Integration status, platform settings, admin users | SA-06, SA-10 |

**Skills:** dataviz for 5.5, security-review for 5.2 and 5.3, logic-gap-audit.
**Exit:** SA-E01 to SA-E21 pass, except those that depend on AI usage.

## Phase 6: WhatsApp, AI, marketing, reports

| # | Task | Spec |
|---|---|---|
| 6.1 | WhatsApp connection, templates, inbox (needs Q13) | WA, INBOX |
| 6.2 | Automations and the full notification list | AUTO, §17 |
| 6.3 | Credit ledger and limits | CRED-01 to 05 |
| 6.4 | AI receptionist, settings, test chat, 60+ conversation tests | AI, AIM |
| 6.4b | Website AI assistant: embed script, chat window, lead capture, abuse and rate limits | D-10, D-30 to 32 |
| 6.5 | Segments, campaigns, promo codes, reviews, unsubscribe | §13, COMP-01 to 03 |
| 6.6 | AI drafting and campaign ideas | AI-11, QUO-08, AIMKT |
| 6.7 | Reports and complete dashboard | REP-01 to 04, DASH-07 |
| 6.8 | Super-admin usage page | SA-05 |

**Skills:** claude-api before 6.3, security-review for 6.1 and 6.4, dataviz for 6.7 and 6.8, humanizer for templates.
**Exit:** all BD-E and SA-E scenarios pass; AI tests show no invented price, time or leaked data. Marketing messages reach only customers who consented.

## Phase 7: Production readiness

| # | Task | Spec |
|---|---|---|
| 7.1 | System Health page, alerts, uptime checks | SA-09, REL-04, 05 |
| 7.2 | Data export and deletion | SET-09, COMP-04 |
| 7.3 | Load test: 10,000 customers and 50,000 jobs | PERF-01 to 03 |
| 7.4 | Full security audit and fixes | SEC-10 |
| 7.5 | Backup restore test | REL-02 |
| 7.6 | Full test in both languages, accessibility review | §23 |
| 7.7 | Production setup, rollback steps, launch checklist | REL-01 |

**Skills:** security-audit, logic-gap-audit, accessibility-review, code-review.
**Exit:** no high-severity findings, restore proven, every applicable acceptance scenario passes on staging.

---

## After these dashboards
Booking widget and page, technician app, marketing website, manager/technician/support roles. The availability engine, permissions and employee records above are designed for them.

## Main risks

| Risk | Response |
|---|---|
| Stripe, Tap or Meta approval is slow | Apply now; adapters let other work continue |
| One business sees another's data | Database security, isolation test on every table |
| Scope is large for a small team | Finish each phase before the next; phases 1 to 5 are usable without phase 6 |
| Arabic added late | Both languages are part of "done" for every task |
