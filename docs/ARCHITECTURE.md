# Architecture

Check current stable versions when scaffolding; none are fixed here.

## 1. Layout

One app serves both dashboards, sign-in and the customer pages. The full tree is in `STRUCTURE.md`.

The API is one modular application, not microservices. Modules call each other through services, never through each other's tables. `packages/domain` has no database or framework code, so it is quick to test.

## 2. Roles that can grow

Today there are two roles, but the model supports many.

| Table | Purpose |
|---|---|
| `users` | Identity only: name, email, password hash, MFA, language. No role column |
| `platform_memberships` | user + platform role (`super_admin` today) |
| `business_memberships` | user + business + role (`owner` today) |

```ts
// packages/access
const roles = {
  super_admin: { scope: 'platform', permissions: ALL_PLATFORM },
  owner:       { scope: 'business', permissions: ALL_BUSINESS },
};
```

Rules:
- API endpoints declare a permission: `@RequirePermission('invoice.issue')`. An endpoint with no declaration is refused by default, and a test lists every route to prove it.
- The UI gets the permission list from the session and uses `can()`.
- Permission names are `resource.action`: `job.assign`, `billing.manage`, `platform.business.suspend`.
- The last active super admin, and a business's only owner, cannot be removed.

| Later need | Change |
|---|---|
| Manager, support or technician role | Add a role entry and a permission list |
| One person in several businesses | Already possible through `business_memberships`; add a switcher |
| Custom roles per business | Move role definitions to a table; checks don't change |

**Employees are not users.** Technicians exist now as `employees` with no login, so the owner can schedule them. Later, `employees.user_id` links a login.

## 3. Tenant isolation

1. Every tenant table has `business_id NOT NULL`, row-level security **enabled and forced**.
2. Policy: `business_id = current_setting('app.business_id', true)::uuid`, for both reading and writing. No setting means no rows.
3. All tenant queries run through `withTenant(businessId, fn)`, which opens a transaction and calls `set_config('app.business_id', $1, true)`. It must be transaction-local, because pooled connections are shared.
4. Foreign keys between tenant tables include `business_id`, so a record can't point to another business's data.

Database roles:

| Role | Used by | Notes |
|---|---|---|
| `migrator` | Migrations only | Owns tables, direct connection |
| `app_tenant` | Business requests | No `BYPASSRLS` |
| `app_platform` | Admin API and cross-tenant jobs | Separate policies. Used only in the platform module |

Create `app_tenant` and `app_platform` **with SQL**. Neon roles made in its console, CLI or API join `neon_superuser`, which can bypass row-level security. A startup check must refuse to run if `app_tenant` has `BYPASSRLS` or owns tables.

Login happens before a business is known, so identity tables are reached only through the auth module.

Required test: create two businesses, then try to read, update, delete and link across them on every resource.

## 4. Sign-in and sessions

- Session ID in an `HttpOnly`, `Secure`, `SameSite` cookie, host-only. Only its hash is stored. CSRF protection on changes.
- One web app and one sign-in page serve both roles (D-55). Each session has one scope, `platform` or `business`, set by the server at sign-in. A business session is refused by every platform endpoint, and a platform session by every business endpoint, except view-as.
- Platform pages live under `/admin`. The server checks the scope before it sends any admin page or data. Hiding a menu item is never the protection.
- Platform sessions are stricter: MFA always, and a shorter time limit.
- TOTP MFA with one-time recovery codes. TOTP secrets are encrypted.
- Sensitive actions ask for MFA again: view-as, payment connection, data export, deletion.
- Changing a password or disabling a user ends all their sessions.

**View as a business:** a separate, read-only session that stores the admin ID, business ID and reason. It lasts 30 minutes, the server rejects every write, secrets stay masked, and each use is audited.

## 5. Plans and entitlements

- `plans`, `plan_versions`, `plan_features`, `country_prices` hold plan data.
- A subscription points to one plan version and price, so later edits don't change it (D-28).
- `entitlements.check(businessId, 'campaign.whatsapp')` returns allowed, limit and used. Admin overrides per business are applied on top.
- Permission and entitlement are separate checks: "may this person do it" and "does the plan include it".
- Access mode comes from status: `full`, `read_only`, or `suspended`. One guard applies it to all writes, with the D-06 exceptions listed in one place.
- Store `suspension_reason`: `payment` or `admin`. A payment lifts only `payment`.

## 6. Core business rules

**Money:** `bigint` minor units plus currency. Round half-up per line, then sum. One library in `packages/domain`.

**Availability and booking:** one function takes hours, exceptions, employees, skills, buffers, reservations and capacity. Booking runs in one transaction:
1. Lock the business's schedule for that day.
2. Recheck the slot.
3. Insert a reservation for a specific capacity unit (a technician, or a numbered business unit).

A PostgreSQL exclusion constraint on unit and time range is the final protection. Owner overrides are stored with `is_override = true`, excluded from the constraint, still counted as busy, and audited.

**State machines** for lead, job, quote, invoice and subscription live in `packages/domain`. Status never changes by a plain update.

**Document numbers:** one counter row per business and type, locked in the transaction that issues the document.

**Time:** stored in UTC, shown in the business's timezone. Working hours are local times, so test daylight-saving changes.

**Edit conflicts:** editable records have a `version`. A stale save returns 409 and the UI offers a reload.

## 7. Webhooks and background jobs

Webhook: verify signature, save the raw event with a unique provider event ID, reply 200, process in the worker. For payments and subscriptions, fetch the current object from the provider so event order doesn't matter. After repeated failures, park the event and alert the super admin.

Jobs are enqueued in the same transaction as the change, and are safe to run twice. Every job carries its `business_id`.

## 8. Platform metrics

- MRR = monthly price, or annual price ÷ 12, after discounts. Trials and credit packs are excluded. ARR = MRR × 12.
- Converted to USD using a stored daily rate. Save a daily snapshot so past figures don't move.

## 9. API and frontend conventions

- REST under `/v1`, Zod validation, unknown fields rejected, cursor pagination.
- Errors: `{ code, message, fields? }`. The UI translates `code`.
- Creating payments, invoices and bookings accepts an idempotency key.
- Server Components for reading, TanStack Query for interactive screens, filters kept in the URL.
- Every screen has loading, empty, error, no-permission, locked-by-plan and read-only states.

## 10. Operations

- Development, staging and production use separate Neon projects or branches, keys and provider accounts. Never copy production data to development.
- CI: type check, lint, unit tests, API and isolation tests on a temporary Neon branch, build, dependency scan.
- Migrations must work with the previous app version (expand, deploy, contract).
- Structured logs with request and business IDs, and no personal data. Sentry for errors.
- Backups: point-in-time recovery of at least 7 days, and a restore test before launch.
- Hosting is undecided. The worker needs an always-on host, not serverless functions.
