# Super-admin dashboard

For Serdeo staff. One role now: `super_admin`, with every platform permission. MFA is always required and every action is audited. Spec: §15 (SA-01 to SA-11), §4, §6.6, §10.1.

**★** marks a rule we added that the spec doesn't cover.

## Features

| Page | Features | Spec | Phase |
|---|---|---|---|
| Sign in | Email and password, MFA, recovery codes, password reset | SEC-01, SEC-02 | 1 |
| Businesses | List; filters for country, plan, status, industry, date; search | SA-02 | 2 |
| Business detail | Profile, owner, plan, subscription, usage, integrations, activity, internal notes, audit log | SA-02 | 2, 5 |
| Business actions | Change plan, extend trial, suspend, reactivate, change limits, grant credits, view as | SA-02 | 5 |
| Overview | Businesses, subscriptions, trials, MRR, ARR, failed payments, AI usage, support requests, each against the previous period. MRR/ARR chart, plans donut, recent sign-ups, date filter, global search, platform status, notifications | SA-01 | 5 |
| Subscriptions | List, cancellations with reasons, churn, trial conversion | SA-03 | 5 |
| Billing | Plans, country prices, annual discounts, trial length, feature limits, AI allowances, credit packs, coupons, failed payments | SA-04 | 5 |
| Support | Tickets, status, assignment, replies, internal notes, priority | SA-08 | 5 |
| Settings | Super-admin users, platform defaults, countries, AI model, legal versions | SA-10 | 5 |
| Usage | AI, WhatsApp, email and storage per business, estimated cost, unusual usage | SA-05 | 6 |
| Integrations | WhatsApp, Stripe and Tap status, failed webhooks, last error | SA-06 | 5, 6 |
| System Health | Uptime, errors, queue, webhook delivery, backups, version | SA-09 | 7 |
| Marketing | Demo requests, contact leads, funnel, coupons in use | SA-07 | With the marketing website |
| Announcements | Banner and email to businesses | SA-07 | Later (D-07) |

## Business logic

**Subscription:** trialing → active → past due → suspended → cancelled.
- Past due: Stripe retries. After 7 days (configurable) the business is suspended for payment.
- Upgrades apply immediately and are prorated. Downgrades and cancellations apply at period end.
- Only verified Stripe events change payment status.
- ★ A trial that ends unpaid becomes read-only (D-04).

**Prices:** per country, with currency, monthly, annual, trial length and limits. A change creates a new version for new subscribers. Existing ones move only by an explicit, audited migration.

**Credits:** a ledger of entries that are never edited. Plan credits reset monthly; purchased packs last 12 months. ★ Use credits that expire soonest first. ★ The balance can't go below zero.

**View as:** asks for MFA and a ★ reason, read-only, banner, audited, ★ 30-minute limit.

**Metrics:** see ARCHITECTURE §8.

## Scenarios and edge cases

Each one becomes an automated test.

| ID | Scenario | Expected |
|---|---|---|
| SA-E01 | Saudi Pro AI price changes | New sign-ups see it; existing subscribers unchanged |
| SA-E02 | Price saves here but fails in Stripe | ★ "Sync failed", old price stays live, retry offered |
| SA-E03 | Trial ends with no card | Read-only, owner asked to choose a plan |
| SA-E04 | Admin extends an expired trial | ★ Account reopens, reason logged |
| SA-E05 | Business suspended by admin, then pays | ★ Stays suspended |
| SA-E06 | Business suspended for payment, then pays | Reactivated automatically |
| SA-E07 | Suspended with jobs today | Jobs can be finished, existing payment links work |
| SA-E08 | Pro AI business downgrades | At period end AI stops; history stays visible |
| SA-E09 | Duplicate Stripe event | Processed once |
| SA-E10 | Stripe events out of order | ★ Final state matches Stripe |
| SA-E11 | Business wants a new country or currency | ★ Blocked once it has a subscription or issued invoice |
| SA-E12 | Two admins edit the same plan | ★ Second gets a conflict and must reload |
| SA-E13 | Removing the last super admin | ★ Blocked |
| SA-E14 | Admin loses MFA device | ★ Recovery code, or reset by another super admin |
| SA-E15 | AI use above 3× the 7-day average | Flagged; ★ not switched off automatically |
| SA-E16 | Coupon expired or at its limit | ★ New use blocked; existing discounts continue |
| SA-E17 | Business asks for deletion | 30-day grace, then deleted except legal records. ★ Subscription cancelled at the start |
| SA-E18 | Any write during view-as | Rejected by the server |
| SA-E19 | Business owner calls an admin endpoint | Rejected |
| SA-E20 | Two admins grant credits at once | Both recorded, balance correct |
| SA-E21 | Exchange rate missing for a day | ★ Use the last known rate and show its date |
