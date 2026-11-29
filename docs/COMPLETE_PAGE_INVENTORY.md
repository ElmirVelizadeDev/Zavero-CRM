# Zavero CRM — Complete Page Inventory and Information Architecture

## 1. Document purpose and scope

This document is the product-level reference for the Zavero CRM frontend sitemap, page responsibilities, route conventions, interaction patterns, permissions, and phased delivery plan. It records both the current Vue route/page foundation and a recommended complete SaaS CRM information architecture.

**Status labels used throughout**

- **Existing — retained content:** current page has meaningful presentation content, but this does not imply backend integration.
- **Existing — scaffold:** the route and page file exist, but the page displays the shared `FeaturePlaceholder`; no feature behavior is implemented.
- **Recommended — new route/page:** proposed for future work; not registered or implemented.
- **Recommended — state/component:** a state, tab, modal, drawer, or workflow within an existing route; not a separate route unless specified.
- **Backend contract required:** the UI must wait for a Laravel API contract. Endpoint names in this document are conceptual, not claims that endpoints exist.

This is a frontend specification, not a promise that every proposed feature belongs in the first release. It does not change application code, backend code, database, or existing documentation.

## 2. Product architecture overview

Zavero is a multi-tenant SaaS product with a shared Laravel application and MySQL database. A global user may belong to multiple companies. Each `company_memberships` row has its own status and one primary company role. Company roles are Admin, Manager, and Employee; their permissions are company-scoped and customizable through a global permission catalog. MVP has no user-level permission overrides. A user may belong to multiple teams. The platform administrator boundary is separate from company memberships and roles. Invitations are email-based and expire after seven days. Subscriptions belong to companies and use Free, Basic, Pro, or Enterprise plans; payment-provider integration is later work.

The browser's selected company is only a request for context. The backend must derive/validate the authenticated user's active membership and enforce tenant-scoped authorization. Route metadata, hidden links, and client-side permission checks are UX only.

```mermaid
flowchart TD
    Visitor[Visitor] --> Website[Public website]
    Website --> Auth[Authentication]
    Auth --> Identity[Global user identity]
    Identity --> Onboarding[Company setup or company selection]
    Onboarding --> Membership{Active company membership?}
    Membership -->|Yes| Company[Company CRM workspace]
    Membership -->|No| Setup[Create company or accept invitation]
    Company --> Tenant[Selected company context]
    PlatformUser[Platform administrator] --> Platform[Platform administration]
    Company -. separate authorization boundary .- Platform
```

### Implementation facts versus product design

| Area | Current verified frontend state | Product target |
|---|---|---|
| Stack | Vue 3, TypeScript, Vite, Vue Router, Pinia, Axios, Tailwind CSS 4. | Keep the current stack. |
| Routing | 72 unique lazy-loaded routes, each resolving to one Vue page file. | Add only justified routes and page states. |
| Layouts | Public, auth, company, platform; system routes use no area layout. | Preserve separate company/platform shells. |
| Page behavior | Home and 404 retain content; other 70 pages use a generic scaffold. | Implement real flows only against defined APIs. |
| State/services | Pinia registered; no stores. Shared Axios client exists; no feature services. | Add state and services when contracts and real behavior exist. |
| Access control | `access` route metadata is descriptive and unenforced; no guards. | Add guards for UX once auth state exists; Laravel remains authoritative. |
| Backend | Laravel 13/Sanctum SPA cookie preparation and `/api/v1/user` exist; CRM endpoints and tenant implementation do not. | API under `/api/v1`, cookie/session SPA auth, company-scoped policies/queries. |

## 3. Existing frontend audit

### Audit results

- **72 routes** are registered across `frontend/src/app/router/routes/`; route names and path patterns are unique. All 72 lazy imports resolve to page components.
- **72 page files** correspond to those routes. `HomePage.vue` and `NotFoundPage.vue` retain their existing presentation. The other **70 pages are scaffolds** using `FeaturePlaceholder.vue`.
- The home page is at `frontend/src/features/website/home/pages/HomePage.vue`. The system 404 is at `frontend/src/features/system/pages/NotFoundPage.vue`.
- Four layout components exist. The auth layout is also used by onboarding. System errors use no layout.
- Route metadata currently declares `layout`, `access`, and `title`. It does not enforce authentication, membership, role, or permission.
- The frontend has no auth/company/platform Pinia stores, route guards, feature API services, form validation schemas, or frontend test/lint scripts. Those must not be assumed by page specifications.
- The shared Axios client is `frontend/src/shared/api/http.ts`. Its current Sanctum cookie configuration does not establish that login endpoints exist.
- Asset conventions and feature structure are described in [FRONTEND.md](FRONTEND.md) and [FRONTEND_ARCHITECTURE.md](FRONTEND_ARCHITECTURE.md). Approved tenancy and database decisions are documented in [MULTI_TENANCY.md](MULTI_TENANCY.md) and [DATABASE_DESIGN.md](DATABASE_DESIGN.md).

### Existing page implementation status

Home is a simple foundation message, not a complete marketing homepage or CRM dashboard. The 404 page is a real fallback presentation. The remaining route components are intentionally minimal; they have no fields, tables, API calls, or business interactions. Therefore, “route exists” below means only that Vue Router can resolve its scaffold.

## 4. Complete application sitemap

```mermaid
flowchart LR
    subgraph Public[Public website]
        Home[/ /]
        Features[/features]
        Solutions[/solutions]
        Pricing[/pricing]
        About[/about]
        Contact[/contact]
        Legal[/terms, /privacy]
    end
    subgraph Identity[Authentication and onboarding]
        Login[/login]
        Register[/register]
        Recovery[/forgot-password, /reset-password]
        Verify[/verify-email]
        Invite[/invitations/accept]
        CompanySetup[/onboarding/company]
        SelectCompany[/select-company]
    end
    subgraph CRM[Company workspace /app]
        Dashboard[/dashboard]
        Customers[/customers]
        Leads[/leads]
        Deals[/deals and pipeline]
        Tasks[/tasks and calendar]
        People[/employees, teams, roles]
        Insights[/reports, activities, notifications]
        Settings[/settings]
    end
    subgraph Admin[Platform /platform]
        PlatformDashboard[/dashboard]
        Companies[/companies]
        Users[/users]
        Plans[/plans and subscriptions]
        Logs[/activity-logs]
        PlatformSettings[/settings]
    end
    Public --> Identity --> CompanySetup --> SelectCompany --> CRM
    Invite --> Identity
    Admin -. platform_admins boundary .- CRM
```

## 5. Public website page inventory

Public pages use `PublicLayout`. Marketing sections are **recommendations**, not statements that the corresponding product capability is already available. Use only approved product facts and real customer-approved evidence.

### 5.1 Home — `/`

**Page ID:** `website.home` · **Component:** `src/features/website/home/pages/HomePage.vue` · **Current:** existing retained content; still a foundation message, not a marketing page · **Priority:** P0.

Recommended section order and behavior:

| Section | Purpose and content | Components/interactions | Destinations |
|---|---|---|---|
| Header/navigation | Explain brand and provide direct entry points. | Existing `WebsiteHeader`; responsive navigation and login link. | Features, Solutions, Pricing, About, Contact, Login. |
| Hero | State the product value proposition without unverified claims. | Headline, concise description, primary/secondary CTA; no invented metrics. | Register or pricing; CTA destination depends on registration flow. |
| Product overview | Explain that Zavero is a company CRM. | Text and brand artwork; avoid implying features are live before release. | Features. |
| CRM feature highlights | Preview customers, leads, deals, tasks, teams, reports as planned/available capabilities accurately. | Reusable feature cards; use status-aware copy. | `/features` sections such as `#customers`. |
| Customer management preview | Describe customer records and relationships once implemented. | Static approved illustration or product screenshot only. | `/features#customers`. |
| Sales pipeline preview | Describe lead/deal workflow only to the implemented scope. | Static product preview; no fabricated pipeline totals. | `/features#sales-pipeline`. |
| Task/team preview | Explain assignment and collaboration only when supported. | Static preview; no fake assignments or names. | `/features#tasks`, `/features#teams`. |
| Reporting preview | Explain available reports, not speculative revenue analytics. | Static layout preview, no generated metrics. | `/features#reports`. |
| How it works | Outline sign-up, company creation/invitation, and workspace selection. | Three or four explanatory steps. | Register, login, invitation acceptance. |
| Benefits | Explain verified workflow benefits. | Short benefit list; avoid quantitative claims without evidence. | Features and Solutions. |
| Pricing preview | Summarize configured Free/Basic/Pro/Enterprise plans. | Plan preview sourced from approved configuration; no hardcoded prices or limits. | `/pricing`. |
| Testimonials | Social proof only with real, approved, attributable quotes. | Testimonial cards only after consent and verification. | No invented customer claims; optional customer story destinations. |
| FAQ | Answer product, onboarding, data isolation, plan, and support questions. | Accordion with keyboard support. | `/faq` (recommended new route) or anchors until it exists. |
| Final CTA | Offer the next verified step. | Register/contact CTA. | `/register`, `/contact`. |
| Footer | Legal links and navigation. | Existing `WebsiteFooter`; add cookie/security links when pages exist. | Terms, Privacy, Cookie Policy, Contact. |

Existing `HomePage.vue` can be replaced with this page in a later implementation task; no home content was changed during this audit.

### 5.2 Features — `/features`

**Component:** `features/website/features/pages/FeaturesPage.vue` · **Current:** scaffold · **Priority:** P0. Use a single overview page with anchor-linked sections for MVP rather than a separate route per feature. This keeps marketing navigation simple and avoids implying depth that has not shipped. Add feature detail routes later only for substantial, independently maintained content or validated SEO needs.

Recommended sections: Customer Management; Lead Management; Sales Pipeline/Deals; Task Management; Team Collaboration; Employee Memberships; Reports/Analytics; Role-Based Access; Multi-Company Workspace; Activity Tracking. Every section must distinguish **available now** from **planned**. No cross-tenant access or platform-admin functionality should be described as a company feature.

### 5.3 Solutions — `/solutions`

**Component:** `features/website/solutions/pages/SolutionsPage.vue` · **Current:** scaffold · **Priority:** P1. Keep one page initially with sections for Small Businesses, Sales Teams, Service Companies, and Growing Organizations. These are audience groupings, not proof of vertical-specific features. Create dedicated industry routes only after product workflows and customer evidence justify them.

### 5.4 Pricing — `/pricing`

**Component:** `features/website/pricing/pages/PricingPage.vue` · **Current:** scaffold · **Priority:** P0. Show Free, Basic, Pro, and Enterprise as configurable plan records. Do **not** invent prices, currencies, billing frequency, seat limits, customer limits, storage quotas, or feature entitlements. Until billing configuration exists, use an approved “contact us”/“details coming” state rather than a fake checkout.

Plan comparison should support: plan name, approved summary, configurable limits, included features, availability, and CTA. Monthly/annual frequency is a product/billing decision. Current backend design has a company subscription but no payment provider or invoice history. Company users may view plan/usage; upgrades/downgrades require a later billing contract. FAQ covers trials, limits, cancellation, and invoices only when policy is defined.

### 5.5 Other public pages

| Page | Route | Purpose/content | Priority/status |
|---|---|---|---|
| About | `/about` | Company/product story using approved facts. | Existing scaffold; P1. |
| Contact | `/contact` | Contact details or validated contact request; rate-limit and privacy review required before submission. | Existing scaffold; P1. |
| Terms and Conditions | `/terms` | Approved terms; legal review required. | Existing scaffold; P0 before public launch. |
| Privacy Policy | `/privacy` | Data collection, processing, retention, rights, and contact details; legal review required. | Existing scaffold; P0 before collecting real user data. |
| Cookie Policy | `/cookies` | Cookie/session and analytics disclosure aligned with actual deployment. | Recommended new route/page; P0 before production. |
| FAQ | `/faq` | Product, account, invitation, plan, and support answers. | Recommended new route/page; P1. Home preview can link here. |
| Security | `/security` | Publish only verified security practices and contact process; do not claim certifications or features without evidence. | Recommended new route/page; P2. |
| Help Center | `/help` | Searchable support content when content ownership/support operations exist. | Recommended new route/page; P2. |

## 6. Authentication and onboarding inventory

Use Sanctum first-party SPA cookie/session authentication. Initialize the CSRF cookie before state-changing requests; never place session/token credentials in localStorage or sessionStorage. `withCredentials` and XSRF support are transport configuration, not proof of an authenticated session. The backend currently has no login, registration, password-reset, invitation, or company-selection endpoints.

### 6.1 Authentication pages

All existing pages use `AuthLayout`. They are currently scaffolds.

| Page/route | Fields and validation | State/redirect/API requirements |
|---|---|---|
| Login `/login` | Email, password; required; normalize email; generic invalid-credentials message. Optional “remember me” only if session policy supports it. | Idle/loading/validation/401/rate-limit/network states. CSRF initialization then credentialed login; success fetches current user and routes to company selection or last authorized workspace. No local token storage. |
| Register `/register` | Name, email, password, confirmation, terms acknowledgement; validate email uniqueness and password policy server-side. Registration creates a global user, not an implicit company role. | CSRF, credentialed request, verification required state; route to verification-pending. Duplicate email response should avoid unnecessary account enumeration. |
| Forgot Password `/forgot-password` | Email. | Generic success regardless of account existence; rate-limit feedback; send reset request with CSRF. Do not reveal whether email is registered. |
| Reset Password `/reset-password` | Email, reset token from link, new password, confirmation. Never persist token in browser storage. | Invalid/expired/used token state; success returns to login. Clear token from address bar after securely reading it where feasible; do not log it. |
| Verify Email `/verify-email` | No new credential form; resend action may be available. | Pending/sent/verified/expired states on one page; resend throttling; after verification route to company selection/onboarding. |
| Invitation Acceptance `/invitations/accept` | Invitation token comes from email URL; account login/registration if needed. Show inviting company and role only from trusted backend response. | Loading, invalid, expired (7 days), revoked, already accepted, email mismatch, unauthenticated, active membership, and success states. After auth, ensure account email matches invite; accept idempotently and route to selected company. Never expose raw token to logs. |
| Logout | No route required. | Header/profile-menu action with confirmation only if unsaved work/session context warrants it; call backend logout, invalidate client user/company state, then route to home/login. CSRF/session rules apply. |

**Verification pending** and **invalid/expired invitation** are states within the existing pages, not additional routes. An optional `/verify-email/pending` route is not recommended unless UX requirements prove a separate deep-link page is useful.

### 6.2 Onboarding and company selection

```mermaid
flowchart TD
    Register[Register global account] --> Verify[Verify email]
    Verify --> Memberships{Active memberships?}
    Memberships -->|None| Welcome[Onboarding welcome state]
    Welcome --> Create[Create company wizard]
    Create --> Complete[Company setup complete]
    Complete --> Workspace[Company workspace]
    Memberships -->|One| Workspace
    Memberships -->|Several| Select[Select company]
    InviteLink[Invitation email link] --> InviteAccept[Accept invitation]
    InviteAccept --> AuthNeeded{Authenticated and matching email?}
    AuthNeeded -->|No| LoginRegister[Login/register, then return to invite]
    AuthNeeded -->|Yes| Join[Create/activate company membership]
    LoginRegister --> InviteAccept
    Join --> Select
```

| Page/route | Specification |
|---|---|
| Company Setup `/onboarding/company` | Existing scaffold. Recommended single-page or short multi-step wizard: company name (required), company slug if user-facing/available (server may generate), timezone, optional business profile fields only when needed. Create company and initial Admin membership atomically on the backend; do not create a company client-side or imply success before API confirmation. Loading, validation, slug conflict, permission, and retry states. Success routes to `/onboarding/complete` as a state, then `/app/dashboard`. |
| Company Selection `/select-company` | Existing scaffold. List only the authenticated user's active memberships, showing company display name and role. Select action submits the chosen ID but backend revalidates membership and company status. One active membership may be auto-selected; zero routes to setup/invitation state; several require choice. Suspended/removed memberships do not enter workspace. |
| Welcome/Completion | Recommended states within setup flow, not routes by default. Explain create-vs-join and confirm server result. |
| Join Company | Invitation acceptance flow, not an independent employee account-creation form. Existing global identity is reused. |

### 6.3 Personal account pages

Personal settings belong to the global user and are distinct from company settings. Recommended new routes use `AuthLayout` initially so they do not require a selected company: `/account/profile`, `/account/security`, `/account/preferences`, `/account/notifications`. Their layout/placement remains a decision before implementation; an account-specific shell is only justified if these pages grow.

| Page | Purpose/fields | Access/dependencies |
|---|---|---|
| Profile | Name, verified email display, locale/timezone if user-level; email change requires verification. | Authenticated global user; profile API contract required. |
| Security | Change password (current/new/confirm); session revocation only if backend supports it. | Authenticated; reauthentication and CSRF required. Active sessions page is not promised. |
| Preferences | Personal locale, date/time format, UI preferences only where supported. | Authenticated; distinguish user preference from company timezone. |
| Personal Notifications | Personal in-app/email preferences by event category. | Authenticated; email delivery controls depend on backend notification policy. |

## 7. Company CRM page inventory

Every company role uses shared pages. The selected membership and backend permission/resource scope determine records and allowed operations. List filters and pagination should be reflected in query parameters (`q`, filter keys, `sort`, `direction`, `page`, `perPage`) when safe and useful to preserve deep links. Never put secrets or invitation tokens in filter state.

### 7.1 Dashboard — `/app/dashboard`

Existing scaffold; P0. Recommended widgets: customer/lead counts, active deal count/value only when amount and currency semantics are stable, pending/overdue/completed task counts, upcoming tasks/activities, recent activity, stage summary, quick actions. Revenue, forecast, conversion rate, and team performance require defined event semantics and permission-scoped backend aggregates; do not invent sample values.

Filters: date range, team/owner only where authorized. Admin sees company-scoped totals; Manager sees company/team data granted by policy; Employee sees permitted/assigned records. Each widget independently handles loading, empty, partial failure, permission denial, and retry. Personalize/rearrange dashboard only P2.

### 7.2 Customers

Current routes: list/create/details/edit. Existing scaffolds; P0. Add one recommended route `/app/customers/import` for a staged import wizard; upload, column mapping, preview, and results are states of that workflow rather than three permanent routes. Export is a list action subject to permission and tenant scope. Archive is a filtered list state (`?status=archived`), not a duplicate module.

**List specification:** searchable by name/company/email/phone; filters for active/archived status, classification/type, owner, tag, created date; sortable by name, company, status, owner, created/updated date; server pagination. Columns: customer/contact name, company, email, phone, classification, status, owner, updated date. Bulk actions only for permitted selection: assign, archive/restore, export. Delete/archive requires a confirmation dialog and explicit retention semantics. Include loading, empty (with create/import CTA), no-filter-results, error/retry, and partial-permission states.

**Create/edit form sections:**

- Basic: customer kind (individual/company), first and last name for individual, company name for organization, status/classification if business defines them.
- Contact: email, phone, website; do not assume email is globally unique because records are company-scoped.
- Address: address lines, city, region, postal code, country; optional unless business rules decide otherwise.
- Ownership: assigned employee/membership selected from active memberships visible in this company; no global user IDs from arbitrary client input.
- Organization: industry/size only if the CRM has defined controlled values.
- Tags and notes: company-controlled tags; notes with length/permission rules.
- Additional custom fields: P2 pending field model and validation design.

Require a display name/company name appropriate to customer kind; email, phone, address, and classification should remain optional unless product decides otherwise. Validate all values on the backend.

**Details page** tabs: Overview; Contact/Company Information; Leads; Deals; Tasks; Activity; Notes; Documents only after private file storage and authorization exist. Actions: edit, assign, archive/restore, create related lead/deal/task/activity. Avoid hard delete by default.

**Import page:** select file, explain supported format/size only after backend support is defined, map columns, preview validation errors and duplicates, confirm import, show row-level results. Do not upload directly to public storage. Requires import authorization, size/type controls, tenant assignment on server, idempotency/duplicate strategy, and audit event.

### 7.3 Leads

Current list/create/details/edit routes; existing scaffolds; P0. Leads List columns: name, company, email/phone, source, status, priority, owner, created date. Search name/company/email/phone; filters source/status/priority/owner/date; sort by name/status/priority/created/updated; server pagination; bulk assignment/status/archive only when permission exists.

Create/edit fields: first/last name or display name, company, email, phone, source, status, priority, assigned membership, related customer (optional), notes, created/contact date if needed. Lead source should be company-configurable in settings rather than a separate CRUD page unless volume warrants one.

Lead Details tabs: Overview; Contact; Notes; Activities; Tasks; Status History; Conversion. Actions: edit, assign, change status/priority, create task/activity, convert, archive. Activity and status history are tenant-scoped.

**Conversion workflow** (modal or focused wizard from details; no route needed initially):

1. Check possible duplicate customers by normalized email/phone within the same company; show matches without exposing another tenant.
2. Choose existing customer or create a new one; show only fields needed for the selected choice.
3. Optionally create a deal if the backend supports an atomic conversion workflow.
4. Confirm; backend rechecks access and performs a transaction/idempotent conversion.
5. On failure, keep lead unchanged and show actionable validation/conflict state; on success show created/linked records and route to customer or deal.

Do not silently create duplicate customers or mark conversion complete before API confirmation.

### 7.4 Deals and sales pipeline

Current list/create/details/edit/pipeline routes; existing scaffolds; P0. List columns: deal name, customer, stage, amount/currency, owner, expected close date, status, updated date. Filters: stage, owner/team, customer, close-date range, won/lost/open; search title/customer; sort by amount/date/name/stage; server pagination; bulk assignment only if supported.

Form fields: title (required), customer (required unless an approved lead conversion case permits otherwise), optional source lead, amount (nonnegative decimal), currency (company-supported value; list of currencies is a decision), stage (active company pipeline), probability (prefer deriving from stage unless product wants override), expected close date, owner membership, notes. Backend validates ownership and same-company relationships.

**Pipeline board:** columns from company pipeline stages; cards show title, customer, amount/currency, close date, owner. Filters/search match list view; summaries are sums within one currency or grouped by currency—never sum mixed currencies without conversion. Drag/drop is an explicit stage-change command with pending/error rollback and server authorization. Provide accessible non-drag stage selection.

Deal Details tabs: Overview; Customer/Lead; Tasks; Activities; Notes; Stage History. Actions: edit, change stage, mark won, mark lost, reopen only under defined rule, assign, create related task/activity. Won/Lost confirmation captures required outcome/reason. Avoid invoice, quote, forecasting, or revenue recognition claims until product/backend scope exists.

Pipeline Settings is a recommended new page at `/app/settings/pipeline` (P1): stage name/order/active state and allowed transitions; prevent removing a stage with open deals without migration/reassignment. Admin/configure permission only. Stage probability defaults and system-stage locking need product decision.

### 7.5 Tasks

Current list/create/details/edit routes; existing scaffolds; P0. `/app/tasks` supports views/tabs for All permitted, My Tasks, Overdue, Completed, with URL-backed view/filter state rather than a route for each list.

Form fields: title (required), description, status, priority, due date/time and timezone, assignee membership, optional related customer/lead/deal, optional reminder only after backend notification support. Validate assignment is an active member of the same company. Comments are not assumed; add only if a comment model/API exists.

List columns: title, status, priority, due date, assignee, related record, updated date. Filters: status, priority, assignee, due range, relation; search title/description; sort due date/priority/created; paginated. Details show overview, due/status/priority, assignee, related records, activity history. Actions: create, edit permitted fields, assign, complete/reopen, archive/delete under policy. Confirm destructive actions; completing is a direct reversible state action if backend allows.

### 7.6 Calendar

Current `/app/calendar`; existing scaffold; P1. Provide month/week/day views, date navigation, “today”, filters, timezone labels, keyboard-accessible list alternative, and event/task detail drawer. MVP calendar can aggregate scheduled tasks and meeting-type activities. A separate event entity, recurring events, invitations/attendees, reminders, and external Google/Outlook sync are not established; do not create event forms that promise persistence until the domain/API is decided. Create task/activity through their real workflows and reflect them in the calendar.

### 7.7 Activities

Current list/details routes; existing scaffolds; P0 basic timeline. Types: call, meeting, email, note, other, provided these are the approved product types. Create activity from a customer/lead/deal detail action using a modal/drawer; the list route is for browsing/filtering, details route for an existing activity. Fields: type, subject/title, occurred-at time, description/outcome, owner membership, and exactly the permitted related company record(s). List filters type, owner, date, related record; columns type, title, related record, actor/owner, date. Distinguish user-entered CRM activities from immutable system `activity_logs`; do not display platform logs as company activity records.

### 7.8 Employees and invitations

Current list/details routes; existing scaffolds; P0. “Employee” represents a company membership, not a new global user. Recommend renaming the route parameter from `:employeeId` to `:membershipId` (same URL shape, same route name/component) to reflect the approved data model. Add `/app/employees/invite` as a dedicated invitation form because role, team selection, email validation, and confirmation are substantial; P0.

Employee list columns: name/email, membership role, team(s), membership status, joined/invited date, last activity only if supported. Filters role/team/status; search name/email; sort name/role/status/date; pagination. Tabs/views: Active, Pending Invitations, Suspended, Removed (removed visibility only for authorized admins). Details sections: user profile (allowed fields), membership/role, team memberships, assigned customers/leads/deals/tasks, activity; show only backend-authorized data.

Invite fields: email, role (company role), optional multiple teams. Backend creates invitation and sends email; expires after 7 days. Flow: validate/scope role and teams; submit; show pending row; resend (rate-limited), revoke (confirm), accept invitation; transactionally create/activate membership. No frontend-created user account. Role change uses a focused modal unless policy requires a review page. Suspend/remove/revoke actions require confirmation and explain impact; protect the last active Admin.

### 7.9 Teams

Current list/create/details/edit; existing scaffolds; P1 (core team membership may be MVP if assignment depends on it). Team list: name, active status, member count, manager only if that concept is approved, updated date. Search, status filters, sort, pagination. Form: name, optional description, active state; team membership selection is multi-select from active memberships in the same company. Team Details sections: overview, members, permitted assigned work, team activity. Add/remove members through a drawer/dialog on details; no separate `/members` route is needed initially. A user can belong to several teams. Composite backend constraints must reject cross-company memberships.

### 7.10 Roles and permissions

Current list/create/details/edit; existing scaffolds; P0 basic RBAC. Role list columns: name, system-default/custom, active, member count, updated date. Create/edit: name, description (if supported), permission groups by module, select-all/clear-with-confirmation. Detail tabs: Overview; Permissions; Members; History if available. Actions: create, edit, deactivate, inspect members; deletion is not default because memberships/invitations reference roles.

Permissions are a global catalog, assigned through company-owned roles. Admin/Manager/Employee defaults are provisioned per company and can be customized. No user-level overrides. UI hides/disables actions based on API-provided permission data only for usability; Laravel policies remain authoritative. Do not permit company roles to edit platform permissions. Protect last-admin membership/role. Record sensitive role/permission changes in audit history.

### 7.11 Reports and analytics

Current overview/sales/employee routes; existing scaffolds; P1. Keep report categories as tabs/filters within `/app/reports` unless a report needs a durable complex workflow; current sales and employee deep links remain. Recommend report categories: customers, leads, deals, tasks, activities, employees/teams, and sales. Each report spec requires metric definitions, grouping, date range, timezone, tenant scope, permission, freshness, and source fields before UI work.

Examples: customer counts by status/date; lead counts by status/source and conversion only with defined conversion events; deals by stage and won/lost value grouped by currency; task completion/overdue counts; employee/team assigned-work aggregates. Exports require `reports.export` and the same company scope. Revenue/forecast/attribution and cross-currency totals are not assumed. Charts and tables need loading, empty, error, no-access, and export states.

### 7.12 Notifications

Current `/app/notifications`; existing scaffold; P1. List shows category, concise message, timestamp, read state, related record link. Filters unread/category/date; pagination. Actions: open related record, mark read/unread, mark all read, dismiss only if backend supports deletion. Event categories may include task assignment/due, invitation, deal/lead changes, team membership, and system announcements only when emitted by backend. Separate in-app feed from email delivery/preferences.

### 7.13 Company settings and subscription

Current settings index, company, general, subscription routes; existing scaffolds. P0 for core company profile and access settings; P1 informational plan/usage; billing actions later.

- **Company settings:** company name/profile, logo/brand only after upload handling is defined, business contact/address. Admin/configure only; company-scoped API.
- **General settings:** locale, timezone, date/time format, currency if supported. Define company-wide effects and warn before changing timezone/currency.
- **Customer/Lead settings:** classification, source, tags as sectioned settings or compact dialogs; avoid a route per small list.
- **Pipeline settings:** separate recommended `/app/settings/pipeline` because stage ordering/transitions affect all deals.
- **Task/activity settings:** status/type configuration only if backend models support it; otherwise defer.
- **Custom fields:** P2; requires schema, validation, permissions, and reporting strategy.
- **Team/Roles shortcuts:** navigation links to existing modules, not duplicate screens.
- **Subscription:** current plan, status, configured entitlements/usage, company-level. No price/quota invention, checkout, payment method, invoice, or cancellation provider workflow before billing support.
- **Data export/deactivation:** Admin-only, confirmation, audit, reauthentication/retention review; not an ordinary preference.

Use settings index with sections and clear breadcrumbs; tabs are suitable for compact related data, while complex pipeline editor merits a page.

## 8. Super Admin page inventory

Platform pages use `PlatformLayout` and the distinct `platform_admins` authorization boundary. Platform administration never derives from a company Admin role. Company data access by support staff must be least-privilege and audited; a platform admin is not automatically a company member.

### 8.1 Platform dashboard — `/platform/dashboard`

Existing scaffold; P1. Widgets: total/active/suspended companies, total users, active subscriptions, plan distribution, recent company registrations, recent platform activity. Revenue appears only when billing data supports it. Filters/date definitions and data freshness must be explicit. Platform-only aggregate API and permission required.

### 8.2 Companies — `/platform/companies`, `/:companyId`

Existing list/details; P0 platform operations. List columns: company, slug/identifier, status, created date, plan/status if available, member count if authorized. Search name/slug; filter status/plan/date; sort; paginate. Details tabs: overview, memberships/users, subscription, platform activity, configuration/status. Actions: suspend/reactivate with reason and confirmation, view permitted account metadata, adjust subscription/plan only under approved policy. Suspension is not deletion and must define user-facing effect. Platform support must not silently impersonate or become a company member.

### 8.3 Platform users — `/platform/users`, `/:userId`

Existing list/details; P0. Users are global identities; details show verified profile fields, account status, company memberships with each independent role/status, and allowed account activity. Actions suspend/reactivate only through platform policy; do not conflate user status with membership suspension. Search/filter/paginate. Changes audited.

### 8.4 Subscriptions — `/platform/subscriptions`, `/:subscriptionId`

Existing list/details; P1. Show company, current plan, subscription status, configured period/trial dates, and provider reference only if one exists. Current proposed MVP schema stores one current subscription per company and no provider billing history. Do not show invoice/payment-method controls without provider integration. Status or plan changes require a reason, authorization, and audit.

### 8.5 Plans — `/platform/plans`, `/create`, `/:planId`, `/:planId/edit`

Existing pages; P1. Plans are centralized Free/Basic/Pro/Enterprise records. Fields/limits/features come from configured plan data; values are not invented in the frontend. List status/sort; details show configured entitlements. Create/edit/deactivate restricted to platform authorization with confirmation and effects preview. Deactivating a plan cannot silently cancel existing company subscriptions.

### 8.6 Platform activity logs — `/platform/activity-logs`

Existing scaffold; P1. Columns: timestamp, actor, action, target type/id, company context, outcome. Filters actor/action/company/date; search by identifiers; pagination. Details drawer shows safe metadata only; never display tokens, passwords, or secret payloads. Export only with explicit platform permission and audit.

### 8.7 Platform settings — `/platform/settings`, `/general`

Existing scaffolds; P2 except required operational settings. Candidate sections: public registration/invitation defaults, platform branding, security/session defaults, platform notification settings. Do not expose arbitrary environment or infrastructure secrets in UI. Clearly distinguish editable product settings from deployment-only configuration.

### 8.8 Platform administrators — recommended new routes

Add `/platform/administrators` and `/platform/administrators/:adminId` (two recommended routes, P0 before self-service platform administration). List current/ revoked platform grants; details show grantor, status, grant/revoke audit. Add/revoke through a confirmation flow on the list/details page; no separate route needed for grant. Require strong reauthentication/least privilege, prevent removing the last operational Super Admin, and audit every change. Whether Platform Admin and Super Admin are separate privilege tiers remains a product/security decision.

## 9. Global and system pages

Current routes: `/forbidden`, `/server-error`, and catch-all `/:pathMatch(.*)*`; all use no layout. Existing 404 content is retained; 403/500 are scaffolds.

| Condition | Recommended treatment |
|---|---|
| 403 Forbidden | Existing `/forbidden` route; generic message, safe return destination, no protected-data detail. |
| 404 Not Found | Existing catch-all; keep working. For tenant resource lookup, backend may choose 404 to avoid enumeration. |
| 419/session expired | Reusable app-level session-expired state triggered by an API response; offer safe login/retry. Not an arbitrary route. Preserve CSRF; never auto-replay unsafe requests without user/API safety. |
| 500 Server Error | Existing `/server-error`; retry/request ID if supplied; no stack traces/secrets. |
| Maintenance | App-level response/state from deployment; no route required. |
| Offline/connection error | Shared feedback component/banner with retry; not a page route. |
| Workspace not found/no active membership | On company selection/guard flow, clear stale tenant context and return to `/select-company` or company setup. State component, not independent route initially. |
| Suspended account/company | Backend-derived explanation and support path; do not let the client restore access. State screen under a neutral/system shell. |
| Subscription limit reached | Contextual limit message with current plan/usage if API returns it; upgrade CTA only when billing workflow exists. |
| Empty states | Reusable feature-specific states inside list/detail pages, with permission-aware CTA. Not routes. |

## 10. Detailed page specifications and interaction standards

The route matrix in Section 12 supplies Page ID, route, component path, layout, access area, parent/navigation, permission boundary, status, and priority for **every current and recommended route**. The feature specifications in Sections 5–9 define page purpose, content, forms, columns, filters, tabs, actions, API dependencies, and states. This shared profile approach avoids repeating identical “N/A” fields 85 times while keeping each page's concrete requirements explicit.

### Shared page-state requirements

- **Lists/reports:** skeleton/loading; empty with permission-appropriate CTA; filtered-empty with clear-filters; error/retry; stale/partial state if API supports it; page-size/total handling. Query state should be bookmarkable where safe.
- **Create/edit forms:** initial, field validation, submitting, backend validation, conflict/duplicate, network failure, success, and dirty-navigation confirmation. Disable duplicate submission; keep user input on recoverable error.
- **Details:** loading, not found/unauthorized, partial data, related-list empty, error/retry. Do not render actions that backend permission data denies; still handle server 403.
- **Destructive or privilege-changing actions:** confirmation dialog stating scope and consequence; require backend authorization; show failure without optimistic permanent removal.
- **Modals/drawers:** use for short contextual actions (assign, add activity, role change, filters); use dedicated routes for substantial multi-section work (create/edit entities, invitations, import workflow, pipeline configuration).
- **Responsive behavior:** tables become accessible horizontal-scroll or compact row cards; retain labels and actions; forms single-column on narrow screens; pipeline board provides list alternative; dialogs fit viewport and preserve focus/keyboard behavior.
- **Accessibility:** semantic headings/forms/tables, labels and errors, keyboard-operable menus/tabs/drag alternatives, visible focus, status not conveyed by color alone.
- **API states:** all endpoints are future dependencies unless explicitly existing. Current backend does not support the CRM fields/flows described here.

### Existing route/page specification index

Every current route's page component is listed in the matrix. `Required permission` is a recommended backend boundary, not current frontend enforcement. `Current status` is based on source inspection; `Priority` is product recommendation.

## 11. CRUD and navigation patterns

| Operation | Recommended presentation | Reason/guardrail |
|---|---|---|
| List/read | Dedicated route. | Searchable, bookmarkable, paginated collection. |
| Create entity | Dedicated route for Customer, Lead, Deal, Task, Team, Role, Plan; invitation has dedicated route. | Multi-field validation and reload-safe UX. |
| Detail | Dedicated route for each entity. | Stable deep link, related tabs and actions. |
| Edit | Dedicated route for current entity forms. | Clear dirty state and browser navigation; small field changes may use a drawer later. |
| Delete/archive/restore | Confirmation dialog or action menu from list/detail. | Destructive but contextual; distinguish archive from permanent deletion. |
| Bulk assignment/status/export | List toolbar after selection. | Must validate each selected record and permission server-side. |
| Customer import | One dedicated `/app/customers/import` staged workflow. | Upload/mapping/preview/results have distinct steps and error review; no fake local import. |
| Lead conversion | Confirmation modal or short wizard launched from lead details. | Contextual conversion with duplicate check; backend transaction; no need for a permanent route unless workflow grows. |
| Pipeline stage move | Drag/drop with accessible alternative and explicit server update. | Must handle failed update and prevent cross-company records. |
| Invite employee | Dedicated page `/app/employees/invite`. | Role/team/email and expiry implications merit a focused form. |
| Resend/revoke invitation | Row action; revoke uses confirmation. | Short operation with clear 7-day status and audit. |
| Change membership role | Modal for one member; full role edit remains a page. | Keep membership operation distinct from editing role permissions. Protect last Admin. |
| Team membership | Drawer/dialog on Team Details; multi-select. | Contextual many-to-many membership. Validate same company. |
| Notifications mark read | Inline action; mark all requires clear scope. | Reversible lightweight state. |
| Company/plan deactivation | Confirmation with consequences; backend audit. | Avoid accidental lockout/data loss. |

## 12. Route naming and complete route table

### Conventions

- Keep existing area prefixes: `website.*`, `auth.*`, `onboarding.*`, `company.*`, `platform.*`, `system.*`.
- Use plural collection paths; use clear singular resource parameters: `:customerId`, `:leadId`, `:dealId`, `:taskId`, `:teamId`, `:roleId`.
- Recommended change: `/app/employees/:employeeId` -> `/app/employees/:membershipId`, retaining route name `company.employees.details` and component. This reflects that an employee page represents company membership. It is one path-parameter naming change, not an additional route pattern.
- Put static paths such as `/app/deals/pipeline`, `/app/employees/invite`, and `/platform/plans/create` alongside dynamic resource routes; Vue Router ranks static segments, but keep definitions readable and test route resolution.
- Use query parameters for list state: `q`, `page`, `perPage`, `sort`, `direction`, plus feature filters. Use a validated `tab` query for detail tabs if deep-linking is needed.
- Keep detail routes for edit distinct as current conventions do. Do not create routes for every modal/action.
- All routes are lazy-loaded. Current `access` metadata is descriptive only. Proposed new route names below follow existing namespace conventions.

### Existing routes — 72

`Current status`: Home and Not Found retain custom content; all other 70 are `FeaturePlaceholder` scaffolds. Every entry is unimplemented for business behavior. `Permission` identifies the future backend authorization check; no frontend guard currently enforces it.

| URL | Route name | Component file (`frontend/src/`) | Layout / access | Parent/navigation | Required permission (proposed) | Priority / status |
|---|---|---|---|---|---|---|
| `/` | `website.home` | `features/website/home/pages/HomePage.vue` | PublicLayout / public | Website root | None | P0 / retained foundation content |
| `/features` | `website.features` | `features/website/features/pages/FeaturesPage.vue` | PublicLayout / public | Website | None | P0 / scaffold |
| `/solutions` | `website.solutions` | `features/website/solutions/pages/SolutionsPage.vue` | PublicLayout / public | Website | None | P1 / scaffold |
| `/pricing` | `website.pricing` | `features/website/pricing/pages/PricingPage.vue` | PublicLayout / public | Website | None | P0 / scaffold |
| `/about` | `website.about` | `features/website/about/pages/AboutPage.vue` | PublicLayout / public | Website | None | P1 / scaffold |
| `/contact` | `website.contact` | `features/website/contact/pages/ContactPage.vue` | PublicLayout / public | Website | None | P1 / scaffold |
| `/terms` | `website.terms` | `features/website/legal/pages/TermsPage.vue` | PublicLayout / public | Footer/legal | None | P0 / scaffold |
| `/privacy` | `website.privacy` | `features/website/legal/pages/PrivacyPage.vue` | PublicLayout / public | Footer/legal | None | P0 / scaffold |
| `/login` | `auth.login` | `features/auth/pages/LoginPage.vue` | AuthLayout / guest metadata | Auth | `auth.login` (backend route policy) | P0 / scaffold |
| `/register` | `auth.register` | `features/auth/pages/RegisterPage.vue` | AuthLayout / guest metadata | Auth | Public registration policy | P0 / scaffold |
| `/forgot-password` | `auth.forgot-password` | `features/auth/pages/ForgotPasswordPage.vue` | AuthLayout / guest metadata | Login | Password-reset rate limit | P0 / scaffold |
| `/reset-password` | `auth.reset-password` | `features/auth/pages/ResetPasswordPage.vue` | AuthLayout / guest metadata | Email link | Valid reset token | P0 / scaffold |
| `/verify-email` | `auth.verify-email` | `features/auth/pages/VerifyEmailPage.vue` | AuthLayout / authenticated metadata | Registration | Authenticated verification state | P0 / scaffold |
| `/invitations/accept` | `auth.accept-invitation` | `features/auth/pages/AcceptInvitationPage.vue` | AuthLayout / public metadata | Email link | Valid invitation; backend rechecks email/token/expiry | P0 / scaffold |
| `/onboarding/company` | `onboarding.company-setup` | `features/onboarding/pages/CompanySetupPage.vue` | AuthLayout / authenticated metadata | Onboarding | `companies.create` plus active user | P0 / scaffold |
| `/select-company` | `onboarding.company-selection` | `features/onboarding/pages/CompanySelectionPage.vue` | AuthLayout / authenticated metadata | Onboarding | Active membership selection | P0 / scaffold |
| `/app/dashboard` | `company.dashboard` | `features/dashboard/pages/DashboardPage.vue` | CompanyLayout / company metadata | Company nav | `dashboard.view` and widget scopes | P0 / scaffold |
| `/app/customers` | `company.customers.index` | `features/customers/pages/CustomersIndexPage.vue` | CompanyLayout / company metadata | Customers | `customers.view` | P0 / scaffold |
| `/app/customers/create` | `company.customers.create` | `features/customers/pages/CustomerCreatePage.vue` | CompanyLayout / company metadata | Customers | `customers.create` | P0 / scaffold |
| `/app/customers/:customerId` | `company.customers.details` | `features/customers/pages/CustomerDetailsPage.vue` | CompanyLayout / company metadata | Customers | `customers.view` + record policy | P0 / scaffold |
| `/app/customers/:customerId/edit` | `company.customers.edit` | `features/customers/pages/CustomerEditPage.vue` | CompanyLayout / company metadata | Customer details | `customers.edit` + record policy | P0 / scaffold |
| `/app/leads` | `company.leads.index` | `features/leads/pages/LeadsIndexPage.vue` | CompanyLayout / company metadata | Leads | `leads.view` | P0 / scaffold |
| `/app/leads/create` | `company.leads.create` | `features/leads/pages/LeadCreatePage.vue` | CompanyLayout / company metadata | Leads | `leads.create` | P0 / scaffold |
| `/app/leads/:leadId` | `company.leads.details` | `features/leads/pages/LeadDetailsPage.vue` | CompanyLayout / company metadata | Leads | `leads.view` + record policy | P0 / scaffold |
| `/app/leads/:leadId/edit` | `company.leads.edit` | `features/leads/pages/LeadEditPage.vue` | CompanyLayout / company metadata | Lead details | `leads.edit` + record policy | P0 / scaffold |
| `/app/deals` | `company.deals.index` | `features/deals/pages/DealsIndexPage.vue` | CompanyLayout / company metadata | Deals | `deals.view` | P0 / scaffold |
| `/app/deals/create` | `company.deals.create` | `features/deals/pages/DealCreatePage.vue` | CompanyLayout / company metadata | Deals | `deals.create` | P0 / scaffold |
| `/app/deals/pipeline` | `company.deals.pipeline` | `features/deals/pages/DealPipelinePage.vue` | CompanyLayout / company metadata | Deals | `deals.view` + `deals.stage.update` | P0 / scaffold |
| `/app/deals/:dealId` | `company.deals.details` | `features/deals/pages/DealDetailsPage.vue` | CompanyLayout / company metadata | Deals | `deals.view` + record policy | P0 / scaffold |
| `/app/deals/:dealId/edit` | `company.deals.edit` | `features/deals/pages/DealEditPage.vue` | CompanyLayout / company metadata | Deal details | `deals.edit` + record policy | P0 / scaffold |
| `/app/tasks` | `company.tasks.index` | `features/tasks/pages/TasksIndexPage.vue` | CompanyLayout / company metadata | Tasks | `tasks.view` + record scope | P0 / scaffold |
| `/app/tasks/create` | `company.tasks.create` | `features/tasks/pages/TaskCreatePage.vue` | CompanyLayout / company metadata | Tasks | `tasks.create` | P0 / scaffold |
| `/app/tasks/:taskId` | `company.tasks.details` | `features/tasks/pages/TaskDetailsPage.vue` | CompanyLayout / company metadata | Tasks | `tasks.view` + record policy | P0 / scaffold |
| `/app/tasks/:taskId/edit` | `company.tasks.edit` | `features/tasks/pages/TaskEditPage.vue` | CompanyLayout / company metadata | Task details | `tasks.edit` + record policy | P0 / scaffold |
| `/app/calendar` | `company.calendar` | `features/calendar/pages/CalendarPage.vue` | CompanyLayout / company metadata | Calendar | `calendar.view` or task/activity read policies | P1 / scaffold |
| `/app/activities` | `company.activities.index` | `features/activities/pages/ActivitiesIndexPage.vue` | CompanyLayout / company metadata | Activities | `activities.view` | P0 / scaffold |
| `/app/activities/:activityId` | `company.activities.details` | `features/activities/pages/ActivityDetailsPage.vue` | CompanyLayout / company metadata | Activities | `activities.view` + record policy | P1 / scaffold |
| `/app/employees` | `company.employees.index` | `features/employees/pages/EmployeesIndexPage.vue` | CompanyLayout / company metadata | Employees | `memberships.view` | P0 / scaffold |
| `/app/employees/:employeeId` | `company.employees.details` | `features/employees/pages/EmployeeDetailsPage.vue` | CompanyLayout / company metadata | Employees | `memberships.view` + membership policy | P0 / scaffold; rename param |
| `/app/teams` | `company.teams.index` | `features/teams/pages/TeamsIndexPage.vue` | CompanyLayout / company metadata | Teams | `teams.view` | P1 / scaffold |
| `/app/teams/create` | `company.teams.create` | `features/teams/pages/TeamCreatePage.vue` | CompanyLayout / company metadata | Teams | `teams.create` | P1 / scaffold |
| `/app/teams/:teamId` | `company.teams.details` | `features/teams/pages/TeamDetailsPage.vue` | CompanyLayout / company metadata | Teams | `teams.view` + record policy | P1 / scaffold |
| `/app/teams/:teamId/edit` | `company.teams.edit` | `features/teams/pages/TeamEditPage.vue` | CompanyLayout / company metadata | Team details | `teams.edit` + record policy | P1 / scaffold |
| `/app/roles` | `company.roles.index` | `features/roles/pages/RolesIndexPage.vue` | CompanyLayout / company metadata | Roles | `roles.view` | P0 / scaffold |
| `/app/roles/create` | `company.roles.create` | `features/roles/pages/RoleCreatePage.vue` | CompanyLayout / company metadata | Roles | `roles.create` | P0 / scaffold |
| `/app/roles/:roleId` | `company.roles.details` | `features/roles/pages/RoleDetailsPage.vue` | CompanyLayout / company metadata | Roles | `roles.view` + role policy | P0 / scaffold |
| `/app/roles/:roleId/edit` | `company.roles.edit` | `features/roles/pages/RoleEditPage.vue` | CompanyLayout / company metadata | Role details | `roles.edit` + role policy | P0 / scaffold |
| `/app/reports` | `company.reports.index` | `features/reports/pages/ReportsIndexPage.vue` | CompanyLayout / company metadata | Reports | `reports.view` | P1 / scaffold |
| `/app/reports/sales` | `company.reports.sales` | `features/reports/pages/SalesReportsPage.vue` | CompanyLayout / company metadata | Reports | `reports.sales.view` | P1 / scaffold |
| `/app/reports/employees` | `company.reports.employees` | `features/reports/pages/EmployeeReportsPage.vue` | CompanyLayout / company metadata | Reports | `reports.employees.view` | P1 / scaffold |
| `/app/notifications` | `company.notifications` | `features/notifications/pages/NotificationsIndexPage.vue` | CompanyLayout / company metadata | Notifications | User's authorized notification feed | P1 / scaffold |
| `/app/settings` | `company.settings.index` | `features/settings/pages/SettingsIndexPage.vue` | CompanyLayout / company metadata | Settings | `settings.view` | P0 / scaffold |
| `/app/settings/company` | `company.settings.company` | `features/settings/pages/CompanySettingsPage.vue` | CompanyLayout / company metadata | Settings | `company.settings.edit` | P0 / scaffold |
| `/app/settings/general` | `company.settings.general` | `features/settings/pages/GeneralSettingsPage.vue` | CompanyLayout / company metadata | Settings | `company.settings.edit` | P1 / scaffold |
| `/app/settings/subscription` | `company.settings.subscription` | `features/settings/pages/SubscriptionSettingsPage.vue` | CompanyLayout / company metadata | Settings | `subscription.view` | P1 / scaffold |
| `/platform/dashboard` | `platform.dashboard` | `features/platform/dashboard/pages/PlatformDashboardPage.vue` | PlatformLayout / platform metadata | Platform nav | `platform.dashboard.view` | P1 / scaffold |
| `/platform/companies` | `platform.companies.index` | `features/platform/companies/pages/PlatformCompaniesIndexPage.vue` | PlatformLayout / platform metadata | Companies | `platform.companies.view` | P0 / scaffold |
| `/platform/companies/:companyId` | `platform.companies.details` | `features/platform/companies/pages/PlatformCompanyDetailsPage.vue` | PlatformLayout / platform metadata | Companies | `platform.companies.view` + target audit | P0 / scaffold |
| `/platform/users` | `platform.users.index` | `features/platform/users/pages/PlatformUsersIndexPage.vue` | PlatformLayout / platform metadata | Users | `platform.users.view` | P0 / scaffold |
| `/platform/users/:userId` | `platform.users.details` | `features/platform/users/pages/PlatformUserDetailsPage.vue` | PlatformLayout / platform metadata | Users | `platform.users.view` + target audit | P0 / scaffold |
| `/platform/subscriptions` | `platform.subscriptions.index` | `features/platform/subscriptions/pages/SubscriptionsIndexPage.vue` | PlatformLayout / platform metadata | Subscriptions | `platform.subscriptions.view` | P1 / scaffold |
| `/platform/subscriptions/:subscriptionId` | `platform.subscriptions.details` | `features/platform/subscriptions/pages/SubscriptionDetailsPage.vue` | PlatformLayout / platform metadata | Subscriptions | `platform.subscriptions.view` | P1 / scaffold |
| `/platform/plans` | `platform.plans.index` | `features/platform/plans/pages/PlansIndexPage.vue` | PlatformLayout / platform metadata | Plans | `platform.plans.view` | P1 / scaffold |
| `/platform/plans/create` | `platform.plans.create` | `features/platform/plans/pages/PlanCreatePage.vue` | PlatformLayout / platform metadata | Plans | `platform.plans.manage` | P1 / scaffold |
| `/platform/plans/:planId` | `platform.plans.details` | `features/platform/plans/pages/PlanDetailsPage.vue` | PlatformLayout / platform metadata | Plans | `platform.plans.view` | P1 / scaffold |
| `/platform/plans/:planId/edit` | `platform.plans.edit` | `features/platform/plans/pages/PlanEditPage.vue` | PlatformLayout / platform metadata | Plan details | `platform.plans.manage` | P1 / scaffold |
| `/platform/activity-logs` | `platform.activity-logs` | `features/platform/activity-logs/pages/PlatformActivityLogsPage.vue` | PlatformLayout / platform metadata | Activity logs | `platform.audit.view` | P1 / scaffold |
| `/platform/settings` | `platform.settings.index` | `features/platform/settings/pages/PlatformSettingsIndexPage.vue` | PlatformLayout / platform metadata | Settings | `platform.settings.view` | P2 / scaffold |
| `/platform/settings/general` | `platform.settings.general` | `features/platform/settings/pages/PlatformGeneralSettingsPage.vue` | PlatformLayout / platform metadata | Settings | `platform.settings.manage` | P2 / scaffold |
| `/forbidden` | `system.forbidden` | `features/system/pages/ForbiddenPage.vue` | None / system | System response | N/A | P0 / scaffold |
| `/server-error` | `system.server-error` | `features/system/pages/ServerErrorPage.vue` | None / system | System response | N/A | P0 / scaffold |
| `/:pathMatch(.*)*` | `system.not-found` | `features/system/pages/NotFoundPage.vue` | None / system | Catch-all | N/A | P0 / retained content |

### Recommended new routes — 13

The following routes do not currently exist. They are recommendations; registration and components are not implemented. “Existing status” is therefore **New**.

| URL | Proposed route name | Component path (`frontend/src/`) | Layout / access | Parent/navigation | Permission boundary | Priority / reason |
|---|---|---|---|---|---|---|
| `/cookies` | `website.cookies` | `features/website/legal/pages/CookiePolicyPage.vue` | PublicLayout / public | Footer/legal | None | P0 before production cookies/analytics. |
| `/faq` | `website.faq` | `features/website/faq/pages/FaqPage.vue` | PublicLayout / public | Website/footer | None | P1 support and product clarification. |
| `/security` | `website.security` | `features/website/security/pages/SecurityPage.vue` | PublicLayout / public | Footer | None | P2; publish only verified controls. |
| `/help` | `website.help` | `features/website/help/pages/HelpCenterPage.vue` | PublicLayout / public | Footer/support | Public help-content policy | P2; requires content/support ownership. |
| `/app/customers/import` | `company.customers.import` | `features/customers/pages/CustomerImportPage.vue` | CompanyLayout / company | Customers list | `customers.import` | P1; real file-validation/import API required. |
| `/app/employees/invite` | `company.employees.invite` | `features/employees/pages/EmployeeInvitationPage.vue` | CompanyLayout / company | Employees list | `memberships.invite` | P0; required invitation onboarding path. |
| `/account/profile` | `account.profile` | `features/account/pages/ProfilePage.vue` | AuthLayout / authenticated | User menu | Own global user profile | P1; layout/placement decision noted below. |
| `/account/security` | `account.security` | `features/account/pages/AccountSecurityPage.vue` | AuthLayout / authenticated | Account navigation | Own account; reauthentication | P1; backend password/session support required. |
| `/account/preferences` | `account.preferences` | `features/account/pages/AccountPreferencesPage.vue` | AuthLayout / authenticated | Account navigation | Own personal preferences | P2; supported preference contract required. |
| `/account/notifications` | `account.notifications` | `features/account/pages/PersonalNotificationPreferencesPage.vue` | AuthLayout / authenticated | Account navigation | Own notification preferences | P1; notification delivery policy required. |
| `/app/settings/pipeline` | `company.settings.pipeline` | `features/settings/pages/PipelineSettingsPage.vue` | CompanyLayout / company | Settings > Pipeline | `pipeline.configure` | P1; pipeline configuration affects company deals. |
| `/platform/administrators` | `platform.administrators.index` | `features/platform/administrators/pages/PlatformAdministratorsIndexPage.vue` | PlatformLayout / platform | Platform Settings/Admins | `platform.admins.view/manage` | P0; manage separate platform boundary. |
| `/platform/administrators/:adminId` | `platform.administrators.details` | `features/platform/administrators/pages/PlatformAdministratorDetailsPage.vue` | PlatformLayout / platform | Platform administrators | `platform.admins.view/manage` | P0; inspect/revoke grant with audit. |

**Do not add separate routes** for verification-pending, invitation-expired/invalid, onboarding welcome/completion, customer import preview/results, every report type, task views, detail tabs, or modal actions by default. Represent these as page states, query-backed tabs, or workflow steps unless browser navigation/product analytics justify a durable route.

## 13. Role and permission matrix

This is a recommended starting permission matrix for company roles. Actual permissions are company-customizable; backend policies and record-level scope decide every request. It is not an immutable role definition.

| Feature | Admin | Manager | Employee |
|---|---|---|---|
| Dashboard | View company metrics/widgets. | View team/allowed metrics. | View self/assigned metrics; company totals only if granted. |
| Customers | View/create/edit/assign/archive; import/export if enabled. | View/create/edit/assign within allowed team scope; no global configuration. | View/create/edit only records allowed by policy; no bulk export by default. |
| Leads | Full company CRUD, assignment, conversion, import/export if enabled. | Operational CRUD/assignment within allowed scope. | Work assigned/visible leads; create/edit only when granted. |
| Deals/pipeline | CRUD, stage management, assignment; configure pipeline separately. | View/edit permitted deals and stage changes; no pipeline config unless granted. | Work permitted deals; no configuration/export by default. |
| Tasks/calendar | Manage company tasks, assign members, manage permitted schedules. | Create/assign operational work in allowed teams. | Manage own/assigned tasks; may create own tasks if granted. |
| Activities | View/create company activities and permitted related records. | Team/operational activities. | Create/view activities for records within scope. |
| Employees/memberships | Invite/change roles/teams/suspend; protect last Admin. | View members; invite/team actions only if explicitly granted. | View permitted directory; no membership administration. |
| Teams | Create/edit/deactivate and manage members. | Manage assigned teams if permission granted. | View own teams; no team configuration. |
| Roles/permissions | Manage company roles and permissions; no direct user override. | View only or manage delegated roles if explicitly allowed. | No role configuration. |
| Reports | View/export company reports; configure only if supported. | View/export permitted team reports. | Own/assigned reports only if supported. |
| Notifications | Company announcements/preferences only with permission. | No global platform notifications. | Manage own read state and personal preferences. |
| Company settings/subscription | Manage company profile/settings; view subscription; billing actions later. | View permitted settings only. | Personal settings only. |
| Platform data | No automatic platform access. | No platform access. | No platform access. |

The granular permission vocabulary may include `view`, `create`, `edit`, `delete/archive`, `assign`, `import`, `export`, and `configure`. The global permission catalog and company role assignment are backend-owned. “Employee sees assigned records” is a suggested default, not a substitute for record visibility rules; clarify whether shared company records are visible to all members.

### Separate platform administrator capability matrix

| Capability | Platform Admin/Super Admin boundary |
|---|---|
| Platform dashboard | View platform aggregates only if `platform.dashboard.view`. |
| Companies | View and lifecycle actions with distinct `platform.companies.*` permission; suspend/reactivate requires reason and audit. |
| Global users | View/disable only through platform user policy; do not imply membership role changes. |
| Company memberships | Inspect cross-company membership only with explicit platform support permission; never become a member implicitly. |
| Subscriptions/plans | View or manage configured records with separate permissions; no payment processing assumed. |
| Activity logs | Read platform audit data, restricted metadata, audited exports. |
| Platform settings | Separate platform configuration permission; secrets are not rendered. |
| Platform administrator grants | Only authorized platform administrators can view/grant/revoke; protect last active operator and audit every change. |
| Company CRM records | No blanket access. Support access/impersonation requires a separately approved, time-limited, visible, audited workflow. |

The number of platform privilege tiers (e.g. Platform Admin vs Super Admin) remains unresolved. Do not assume every `platform_admins` record has identical unrestricted access without a backend policy decision.

## 14. Feature folder architecture

Current root: `frontend/src/app`, `features`, and `shared`. Existing page modules are real directories but most currently contain route scaffolds. The tree below reflects implemented locations only; it does not represent planned empty folders.

```text
frontend/src/
├── app/
│   ├── App.vue
│   ├── main.ts
│   ├── layouts/                         # Public/Auth/Company/Platform
│   ├── router/{index.ts,routes/,types/}
│   └── styles/{main.css,tokens.css,theme.css,base.css,typography.css,accessibility.css}
├── features/
│   ├── website/{home,features,solutions,pricing,about,contact,legal,shared}/
│   ├── auth/ onboarding/ dashboard/ customers/ leads/ deals/ tasks/
│   ├── calendar/ activities/ employees/ teams/ roles/ reports/
│   ├── notifications/ settings/ system/
│   ├── company-shell/ platform-shell/
│   └── platform/{dashboard,companies,users,subscriptions,plans,activity-logs,settings}/
└── shared/
    ├── api/http.ts
    ├── components/{feedback,navigation,ui}/
    └── composables/useResponsiveSidebar.ts
```

The 72 registered pages each import one non-empty stylesheet from their feature's `styles/` directory. The 70 scaffold pages use the shared `FeaturePlaceholder` for common structure while retaining an individual page class and stylesheet. Home and Not Found keep their own content and styles. Node's built-in test at `frontend/tests/architecture.test.mjs` checks the route names/paths and one-to-one component/style mapping. Keep feature-specific forms/tables/filters/details tabs with their feature. Platform pages stay under `features/platform`, not company features; `shared/api/http.ts` remains transport only.

## 15. Shared component recommendations

Implemented shared UI foundations are `AppButton` (variants, sizes, loading/disabled state, and slots) and `AppCard` (semantic element and padding). Other controls such as form fields, dialogs, data tables, and notifications remain future work until real API-backed features need them. Keep domain components feature-local (`CustomerTable`, `DealStageColumn`, `MembershipRoleDialog`). Website header/footer stay website-specific. A system error renderer can be shared while status content remains meaningful.

Shared data components must support accessibility, loading/empty/error, and permission-aware actions without embedding company business rules. Do not create a generic form/table framework before repeated patterns are known.

## 16. MVP versus future roadmap

| Priority | Scope | Dependencies/deliverables |
|---|---|---|
| **P0 — coherent MVP** | Sanctum login/logout/verification and password recovery; company creation/selection/invitations; company dashboard baseline; customer/lead/deal/task CRUD; activities; employee invitation/membership; basic teams and company roles/permissions; company profile/settings; platform company/user oversight; required legal/privacy/cookie pages; system error/empty/loading states. | Backend tenancy schema, API contracts, session flow, policies, company-scoped relationships, form validation, audit events, cross-tenant tests. UI must not launch protected routes as secure before authorization exists. |
| **P1 — important after core** | Customer import/export; calendar views of scheduled work; role/team performance and basic reports; notification inbox/preferences; pipeline settings; plan/usage visibility; FAQ; improved public solutions/contact; platform subscriptions/plans management. | Stable domain models, authorization matrix, notification/event definitions, import validation, reporting metric definitions, plan configuration. Billing controls remain unavailable without provider. |
| **P2 — advanced/future** | Help center/search, security marketing page after proof, custom fields, advanced analytics/forecast, report builder, workflow automation, recurring events, external calendar sync, custom dashboards, sophisticated support impersonation, payment-provider checkout/invoices/payment methods. | Product/legal/security decisions, additional backend APIs/services, data governance, third-party integration and audit requirements. |

P0 intentionally does not mean every settings option or report type is ready. A coherent MVP needs working identity, tenant selection/isolation, core records, membership access, and basic operational workflows rather than many inert routes.

## 17. Feature dependencies

```mermaid
flowchart TD
    Auth[Global identity and Sanctum session] --> Verify[Email verification]
    Auth --> Company[Company creation]
    Company --> Membership[Company membership and default Admin role]
    Invite[Invitation email and acceptance] --> Membership
    Membership --> Tenant[Tenant context and backend policy]
    Tenant --> Roles[Company roles and permissions]
    Tenant --> Customers[Customers]
    Tenant --> Leads[Leads]
    Customers --> Deals[Deals]
    Leads --> Deals
    Customers --> Tasks[Tasks and activities]
    Leads --> Tasks
    Deals --> Tasks
    Membership --> Teams[Teams and assignments]
    Teams --> Reports[Team reports]
    Customers --> Reports
    Leads --> Reports
    Deals --> Reports
    Tasks --> Reports
    Plans[Plans and company subscription] --> Usage[Usage and limits]
    Usage --> Billing[Billing provider workflows later]
    PlatformAdmins[Separate platform_admins boundary] --> PlatformOps[Platform companies/users/plans]
```

1. Authentication and membership precede CRM access. Tenant context/policies precede every tenant-owned endpoint.
2. Company, role, and permission design precedes employee/role administration.
3. Customer/lead ownership and conversion rules precede deals and cross-record detail tabs.
4. Tasks/activities precede calendar and operational dashboards.
5. Stable event/data definitions precede reports and analytics.
6. Plan entitlement data precedes usage display; payment-provider integration is later and must not block informational plan visibility.

### Key workflows

```mermaid
flowchart LR
    Lead[Lead details] --> Duplicate[Check same-company customer duplicates]
    Duplicate -->|Existing match| Link[Select existing customer]
    Duplicate -->|No match| NewCustomer[Create customer fields]
    Link --> OptionalDeal[Optional deal if supported]
    NewCustomer --> OptionalDeal
    OptionalDeal --> Confirm[Confirm conversion]
    Confirm --> Backend[Backend transaction and policy check]
    Backend -->|Success| Result[Customer/deal links and status history]
    Backend -->|Failure| Recover[Keep lead unchanged; show recoverable error]
```

```mermaid
flowchart LR
    InviteForm[Admin enters email, role, teams] --> Validate[Backend validates active inviter, same-company role and teams]
    Validate --> Send[Store token hash; send 7-day invitation]
    Send --> Pending[Pending invitation row]
    Pending -->|Resend| Throttle[Rate-limited resend]
    Pending -->|Revoke| Revoke[Confirm and audit revoke]
    Pending -->|Accept| Accept[Verify token, expiry, email and identity]
    Accept --> Membership[Transactionally activate/create membership]
    Membership --> Select[Select company/workspace]
```

## 18. Missing pages and recommended additions

1. **Employee invitation page** — P0; current employee list/details lack invitation creation route.
2. **Platform administrator list/details** — P0; current UI has no page for the separate platform authorization boundary.
3. **Cookie policy** — P0 before production cookies/analytics; legal content requires review.
4. **Customer import workflow** — P1; current customer routes do not cover import preview/results. Requires backend import support and secure file validation.
5. **Company pipeline settings** — P1; deal pipeline is present, configuration route is absent.
6. **Personal account profile/security/preferences/notification pages** — recommended routes separate from company settings; their layout and contracts need decision.
7. **FAQ, Security, Help Center** — P1/P2 additions only with support/content ownership and verified security statements.
8. **Verification and invitation state coverage** — add states to existing pages, not duplicate routes by default.
9. **Report coverage** — report categories are not complete. Start with overview/sales/employee; add other metrics as tabs/filters only after metric definitions and API support.
10. **Security/tenant states** — make no-active-membership, suspended membership/company, expired session, and subscription-limit states clear and safe; most should be reusable state components, not routes.

No functionality listed here is verified as implemented. Existing backend API currently exposes only the current-user route for the SPA; all CRM operations require future `/api/v1` contracts.

## 19. Duplicate and unnecessary page review

- No duplicate route names or route path patterns were found among the 72 current routes.
- The public home and system 404 each have one component; neither should be duplicated.
- Company Admin, Manager, and Employee should not have separate copies of customer/deal/task pages. Use one page set and API-sourced permissions.
- Current company subscription and platform subscription pages have separate responsibilities; do not merge them.
- Company activity history and platform `activity_logs` are distinct; do not present platform logs as an ordinary company timeline.
- Customer archive, pending invitations, my/overdue/completed tasks, report categories, verification pending, and invitation errors are states/tabs/filters by default, not extra routes.
- The new recommended pages are justified by distinct workflows or account boundaries; help/security/FAQ remain conditional on real content ownership.
- Existing 70 placeholder routes should not be counted as delivered modules. Keep a scaffold only while it is useful for route/layout planning; replace it with the working feature or remove it in a separately reviewed implementation decision.

## 20. Final completeness checklist

- [x] Current frontend structure and docs inspected; pre-existing working tree changes recorded and preserved.
- [x] Existing route count verified: 72; current page count verified: 72.
- [x] Existing page state distinguished: 2 retained-content pages, 70 placeholders.
- [x] Public, auth/onboarding, company CRM, platform, and system areas specified.
- [x] Routes, components, layouts, access areas, route names, and permission boundaries inventoried.
- [x] CRUD patterns, forms, list columns/filters/sorting/pagination, details tabs, dialogs, and workflow states specified by feature.
- [x] Company role matrix and separate platform-admin capability boundary documented.
- [x] Shared-database tenant context and backend authorization decisions respected.
- [x] MVP/future scope and feature dependencies included.
- [x] Proposed additions distinguished from existing routes; no unsupported functionality represented as implemented.
- [x] No code or database changes made for this document.
