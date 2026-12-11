# Business dashboard

For the business owner. One role now: `owner`, with every business permission. English and Arabic, on desktop, tablet and phone browsers. Spec: §7 to §13.

Technicians will use a mobile app later (D-11). Until then they are employee records without a login, and the owner can update job statuses for them (JOB-06, TEAM-04).

**★** marks a rule we added that the spec doesn't cover.

## Features

| Page | Features | Spec | Phase |
|---|---|---|---|
| Account | Sign up, email verification, sign in, MFA, password reset | ONB-01 | 1 |
| Onboarding | Business details, industry templates, services, hours, areas, setup checklist | ONB-02 to 07 | 2 |
| Services | English and Arabic names, price type, duration, buffers, add-ons, skills, checklist | SVC-01 to 04 | 2 |
| Team | Employees without login, skills, hours, days off, deactivate | TEAM-01, 03, 04 | 2 |
| Settings | Profile, branding, hours, booking rules, taxes, documents, security | SET-01 to 04, 07 | 2 |
| CRM | List, filters, profile with full history, tags, notes, consent, import, export, archive | CRM-01 to 08 | 3 |
| Leads | Board, list, source, follow-ups, lost reason, convert | LEAD-01 to 05 | 3 |
| Calendar | Day, week, month, per-technician, drag and drop, dispatch board, conflicts, holidays | CAL-01 to 10 | 3 |
| Jobs | Create, assign, status, reschedule, cancel, hold, duplicate, repeat, share on WhatsApp | JOB-01 to 06, REC-01 to 06 | 3 |
| Quotations | Items, options, discount, tax, deposit, PDF, online approval, revisions | QUO-01 to 07 | 4 |
| Invoices | From job or quote, PDF, payment link, part payment, void, refund record, reminders | INV-01 to 08, TAX-01 to 03, JOB-07 | 4 |
| Payments | List, filters, export, Stripe and Tap connection | PAY-01 to 08 | 4 |
| Subscription | Plan, usage, upgrade, downgrade, cancel, Serdeo invoices | SET-08, SUB-01 to 08 | 4 |
| Dashboard | Cards, charts, today's schedule, upcoming, activity, quick actions, search, notifications, live updates | DASH-01 to 12 | Basic 3, complete 6 |
| Help | Send a support ticket and read replies | SA-08 | 5 |
| WhatsApp Inbox | Connect number, chats, media, templates, notes, AI takeover | WA-01 to 05, INBOX-01 to 07 | 6 |
| Automations | Reminders and follow-ups, on/off, timing, wording | AUTO-01 to 04, §17 | Email 4, WhatsApp 6 |
| AI | Instructions, FAQs, allowed actions, approvals, test chat, credits | AI-01 to 11, AIM, CRED | 6 |
| Website AI assistant | Embed code, colours, greeting, allowed websites, on/off. Chats appear in the same inbox; leads are created automatically | D-10, D-30 to 32 | 6 |
| Marketing | Campaigns, segments, promo codes, reviews, follow-ups, results, AI ideas | §13 | 6 |
| Reports | Basic and advanced, comparison, CSV | REP-01 to 04 | 6 |
| Data | Export everything, request deletion | SET-09, COMP-04 | 7 |

**Waiting for the technician app:** live map, duty status, automatic timesheets, technician photos and signatures.

## Business logic

**Main flow:** lead → quote → booking → job → photo check → invoice and payment link → payment → review request. Fixed-price services can skip the quote.

**Scheduling**
- Every booking uses the one availability engine.
- Bookings are confirmed automatically or wait for approval, by setting.
- A job is Scheduled when it has a time and a technician, or a time only if the business has no technicians.

**Visit to payment (D-47 to D-53)**
- Assigned → On the way → Arrived → Working → Check photos → Link sent → Paid.
- ★ The customer is asked to pay only after the owner approves the photos.
- ★ Approving issues the invoice and sends the payment link. The job closes when the payment provider confirms the full payment.

**Quotes and invoices**
- Approving a quote marks the lead Won and creates the customer.
- Issued invoices can't be edited: void and reissue. Numbers have no gaps and are given on issue.
- ★ Items copy the service's name, price and tax, so later changes don't affect old documents.
- Job and payment status are separate. A job closes when completed and fully paid, or by hand.

**Payments**
- Money goes straight to the business's own Stripe or Tap account.
- Online payments count only after provider confirmation. Cash and transfers are recorded by hand.

**Messages, AI, marketing**
- WhatsApp: free replies within 24 hours of the customer's last message, then approved templates only.
- AI uses only real prices and slots from tools. It never sends a quote or campaign.
- Marketing goes only to customers who consented. The owner approves every campaign.

**Plans:** locked features show an upgrade message.

## Scenarios and edge cases

Each one becomes an automated test.

| ID | Scenario | Expected |
|---|---|---|
| BD-E01 | Two customers choose the last slot | One succeeds, the other picks again |
| BD-E02 | Owner assigns a busy or off-duty technician | Warning; ★ override allowed and audited |
| BD-E03 | Technician declines, recorded by the owner | Job unassigned, owner sees it on the dispatch board |
| BD-E04 | Deactivating a technician with future jobs | ★ Must reassign or unassign first |
| BD-E05 | Editing one visit of a repeating job | Ask: this visit, or this and future visits |
| BD-E06 | Hours change after bookings exist | ★ Bookings kept, conflicts flagged |
| BD-E07 | Service price changes | ★ Existing documents unchanged |
| BD-E08 | Service with future bookings is removed | ★ Archived, not deleted |
| BD-E09 | Customer opens an expired quote | ★ Can't approve; can request a new one |
| BD-E10 | Quote revised while the customer has the old link | ★ Old version can't be approved |
| BD-E11 | Quote approved, deposit fails | ★ Stays approved, "Deposit pending", retry |
| BD-E12 | Part payment | "Partially paid" and balance shown |
| BD-E13 | Online payment after cash was recorded | ★ Link closed at zero balance; overpayment flagged |
| BD-E14 | Job cancelled after a deposit | ★ Owner chooses refund or credit |
| BD-E15 | Voiding an invoice that has payments | ★ Blocked until payments are refunded or moved |
| BD-E16 | Stripe or Tap disconnects | Owner alerted, manual payments still work |
| BD-E17 | Import has duplicates or bad rows | Skip, update or create; errors per row |
| BD-E18 | Same phone, different name | ★ Linked to existing customer, flagged |
| BD-E19 | AI credits run out | AI stops, owner takes over, customer sees no error |
| BD-E20 | Owner replies while AI is active | ★ AI pauses on that chat |
| BD-E21 | Customer sends "STOP" or the Arabic equivalent | Marketing stops; booking messages continue |
| BD-E22 | AI asked for a discount or another customer's data | Refused, nothing leaked |
| BD-E23 | Owner opens another business's record by URL | Not found |
| BD-E24 | Saving while suspended or read-only | Rejected, except D-06 cases |
| BD-E25 | Clocks change on a booking day | Local time stays correct, no lost or doubled slot |
| BD-E26 | Invoice in KWD, BHD or OMR | 3 decimals everywhere, including the PDF |
| BD-E27 | Form submitted twice on a slow connection | One record created |
| BD-E28 | Open plan limit reached, e.g. monthly campaigns | Clear message and upgrade option |
| BD-E29 | Technician marks done with no photo or an open checklist | ★ Blocked with a clear message |
| BD-E30 | Photos are not good enough | ★ Owner sends the job back with a reason; it returns for a new check |
| BD-E31 | File is not an image, is too large, or there are more than 10 | ★ Skipped with a message; good photos are kept |
| BD-E32 | Owner approves a job without a price | ★ Must add a price first |
| BD-E33 | Owner approves twice | ★ One invoice, one link |
| BD-E34 | Deposit covers the full amount | ★ Job closes, no link is sent |
| BD-E35 | Customer's card is declined | Invoice stays unpaid, the same link works again |
| BD-E36 | WhatsApp or card payments are disconnected at approval | ★ See D-52 and D-53 |
