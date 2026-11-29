# Zavero CRM — Multi-Tenancy and Tenant Isolation

## Document status

This document describes approved product decisions and future security rules; it does not claim they are already implemented. The backend currently has a Laravel 13 API with Sanctum SPA cookie preparation and a `/api/v1/user` endpoint. At the time of the audit, company, membership, tenant middleware, roles, policies, and CRM resources were not present. Facts about the existing model and tables are in [ARCHITECTURE.md](ARCHITECTURE.md); the future table design is in [DATABASE_DESIGN.md](DATABASE_DESIGN.md).

## Approved architecture

- The SaaS is multi-tenant: one Laravel application and one shared MySQL database.
- A global user can belong to multiple companies. Company roles are not stored in `users`; they are stored separately for each company in `company_memberships`.
- Each membership has one primary company role: Admin, Manager, or Employee. Roles belong to a company, and that company's role permissions can be customized. The MVP has no user-level permission overrides.
- A user can belong to multiple teams within a company. `team_members` links to memberships, and a database constraint also enforces matching `company_id` values.
- The platform Super Admin is separate from company roles and uses a separate `platform_admins` authorization boundary.
- Company invitations are sent by email, are valid for 7 days, and store only a token hash in the database.
- The initial API is for the first-party Vue SPA; authentication uses Sanctum session cookies and CSRF. This decision does not imply a general bearer-token API.
- Platform plans are Free, Basic, Pro, and Enterprise; each subscription belongs to a company. A payment provider has not been selected or integrated.

## Tenant identification

1. First authenticate the user with the session cookie (currently only Sanctum infrastructure preparation exists; there is no login endpoint).
2. The client may send a company identifier when selecting a company, but that value is not trusted by itself. The server must find the user's membership, verify `status=active`, and confirm that the company is available.
3. After validation, store the active `company_id` for the request in server-side tenant context. This context must remain immutable during the request and must be passed explicitly to workers/jobs.
4. When switching companies, create a new request/context; do not reuse previous permission results, membership, or team data. Recheck the new membership, company status, and role/permissions.
5. The same user may be an Admin in Company A and an Employee in Company B. Evaluate each request only against the membership role and permissions for the selected company.

Even if `company_id` comes from a route, header, or body, use it only after checking membership. Using an opaque ID in the URL does not replace authorization.

## Tenant isolation rules

### Request and tenant context

Responsibilities of future middleware:

- Identify routes that require company context after authentication with `auth:sanctum`.
- Parse the company-selection parameter and verify membership and company status.
- Add only the verified company and membership to the request context.
- Deny access to company data if there is no active membership (standardize the appropriate 403/404 policy before endpoints are implemented).
- Separate public and platform-only routes from routes that require company context.

Middleware identifies only the selected tenant; it does not replace resource authorization. Do not assume tenant context is automatically present in queue jobs, event listeners, scheduled tasks, or exports. Include the company and actor/source explicitly in the job payload.

### Database queries and relationships

- Scope every list/detail/update/delete query for a tenant-owned model by `company_id`. Do not use an unscoped global `Model::find($id)` outside tenant context.
- Use tenant-constrained route model binding. Apply the tenant scope before looking up the record.
- Set `company_id` on created records from server-side tenant context; do not accept a company ID from the request body through mass assignment.
- Use a `(company_id, id)` unique parent key on tenant-owned tables and composite FKs on related tables. Verify the same-company condition in both the database and application for relationships among customers, assignee memberships, deals, tasks, and teams.
- Use tenant-scoped unique constraints, for example `UNIQUE(company_id, slug)`; global identifiers such as user email are exceptions.
- An Eloquent global scope can provide useful defense in depth, but it can be bypassed and must not be the sole protection. Scope queries that require tenant context explicitly at a tested repository/action/controller boundary; bypass/admin queries must be separate and auditable.
- Include company scope in cache keys, storage paths, exports, and background-job identifiers. Cache/shared file paths must not collide across tenants.

### Backend authorization

Authentication answers “who is the user?”; authorization answers “is this user allowed to perform this action in the selected company?” Authentication alone must not expose tenant data.

- Role-based access control combines a membership's primary role with that role's company-customizable permissions.
- A policy checks the user, active membership, company context, resource ownership, and permission for every operation. A controller must not skip policy checks just because route middleware exists.
- Copy the standard Admin/Manager/Employee permission map into company-specific roles when creating a company; the company can customize those permissions later.
- Block removal or revocation of admin access from the last active Admin. Perform role/permission changes within a transaction.
- Hiding buttons and pages in the frontend is for UX only. The API checks permissions on every request.

## Cross-tenant protection and IDOR

Sending the ID of another company's customer, lead, deal, task, activity, file, or report must never reveal or modify that record. Even if the record ID is valid, the tenant-scoped query must not find it; a policy must perform an additional check.

Key safeguards:

1. Restrict all tenant queries to the active context's `company_id`.
2. Scope resource route binding; do not allow ownership to be overwritten from the body/query string.
3. Composite FKs reject customer/deal, team/membership, role/membership, and invitation/role relationships with different company IDs.
4. If a user's membership is `suspended` or `removed`, reject company-context selection and subsequent requests from an existing session. Check membership status on each request or use a safe invalidation mechanism; do not retain long-lived stale permission caches.
5. Choose a consistent API policy for `404` (hide the resource) and `403` (found but forbidden); neither removes the need for authorization checks.
6. Store tenant-owned files in private storage under a company prefix; downloads require a separate policy check.
7. Cross-company export/report queries require separate platform authorization and must be audited.

For team relationships, the composite FKs in `team_members(company_id, team_id, membership_id)` enforce `team.company_id = membership.company_id` at the database level.

## Super Admin isolation

The Company Admin operates only through their own `company_memberships` and company-scoped policies. A Platform Admin is separately checked through an active `platform_admins` record; it is not assigned a company role, and a company Admin role does not automatically grant platform access.

- Platform routes must have separate route groups and authorization middleware/policy boundaries.
- Do not derive platform permissions from company permissions or company permissions from platform-admin status.
- Define purpose and least-privilege rules for Platform Admin access to company records; audit every access/impersonation/change with actor, company, action, and time.
- If support impersonation is required, provide a separate, explicitly enabled, time-limited, user-visible, and audited mechanism; do not silently add it to the initial auth flow.
- `active/revoked` status in `platform_admins` defines this boundary. If Platform Admin and Super Admin require different permission levels, decide on a separate platform role/permission design.

## Sanctum and session security

Sanctum uses a session cookie for the first-party SPA; the token table is not a substitute for this flow. The current backend has `statefulApi()`, stateful domains, credentialed CORS, the CSRF cookie endpoint, and an `/api/v1/user` route protected by `auth:sanctum`. Login/logout and company-selection endpoints do not yet exist. See the [SPA authentication guide](SPA_AUTHENTICATION_SETUP.md) for current details and the local flow.

Keep CSRF checks for future login, company-switch, logout, and state-changing requests. Production cookie/CORS origins must use an explicit allowlist; do not combine wildcard origins with credentials. Company switching is not limited to frontend state: the server must verify the new membership and permissions.

## Security testing strategy

Write tests for each tenant resource and HTTP operation using the same tenant matrix wherever practical. Factories create separate users/memberships/records for Company A and Company B. Failure tests should verify not only the status code but also that the response body does not leak data, no side effect occurs, and related records remain unchanged.

| Scenario | Expected check |
|---|---|
| User A accesses Company A data | Return 200 with an active membership and suitable permission; return only Company A data. |
| User A attempts to access Company B data | If there is no membership in B, return the chosen 403/404 response; do not leak the B record or its fields. |
| The same user has different roles in A and B | After switching tenants, each company's permission matrix applies; do not reuse the previous context cache. |
| Membership is suspended | Reject company selection and subsequent requests from the existing session; do not affect the user's membership in another company. |
| Employee attempts a forbidden operation | The backend policy returns 403/404; no database change occurs. |
| An Admin from Company A attempts to manage Company B | Reject unless the user has a B membership/platform permission. |
| Super Admin has no company role | Grant platform-route access only through an active `platform_admins` boundary; require a separate membership/policy for company routes. |
| A membership from another company is added to a team | Composite FK and application validation reject the operation. |
| A forged/modified `company_id` is submitted | Do not establish context without a membership check; scope the query/response to an authorized company only. |
| Invalid, expired, or revoked invitation token | Reject acceptance; verify the token hash, expiry, and single-use status. |
| Platform Admin accesses company data | Write every support/impersonation action to the audit log with the correct actor and company scope. |

Run Sanctum cookie/session/CSRF browser integration tests separately from `actingAs()` authorization tests after login endpoints exist. Concurrent-request and transaction tests should verify changes that must take effect immediately, such as membership suspension/role revocation.

## Topics requiring decisions

- Will Platform Admin and Super Admin have separate permission levels?
- Will company ownership be separate from the Admin role? This design does not assume a separate owner FK.
- Will the company ID be carried in the URL, a header, or a server-stored user-selected context? The server must recheck membership in every case.
- What happens to active sessions, exports, files, and subscriptions when a company is suspended/soft-deleted?
- When a release changes the default permission map, will it update existing company roles automatically or apply only to new companies?
- Is impersonation required for platform support, and what audit/consent rules will apply?

## Inconsistency with the existing `ARCHITECTURE.md`

The “Data and tenancy” section of `docs/ARCHITECTURE.md` says that the single-company versus multi-company decision has not been made. This no longer matches the currently approved multi-tenant/shared-database decision. The scope of this task prohibits changing that file, so this note only identifies the inconsistency. The `backend/` code still has no tenant implementation.
