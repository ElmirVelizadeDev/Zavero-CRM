# Zavero CRM Frontend Architecture

## 1. Scope and current implementation status

This document records the frontend structure after the architecture foundation was organized. It distinguishes implemented foundation code from planned product behavior. The public home page and not-found page retain their existing content. Other listed route pages are minimal scaffolds; they do not implement CRM, authentication, authorization, analytics, or persistence.

The frontend is a Vue single-page application in `frontend/`, separate from the Laravel API in `backend/`. The frontend currently has no feature API services beyond the shared Axios client, no Pinia stores, and no route guards. Route metadata describes intended access areas but is not enforced security. Backend authorization remains the security boundary.

## 2. Technology stack

- Vue 3 with TypeScript and Vue Single-File Components.
- Vite 8 and `@vitejs/plugin-vue` for development and production builds.
- Vue Router 5 with browser history and lazy-loaded page components.
- Pinia registered once at application startup; no stores are created until there is real shared state.
- Axios shared client in `src/shared/api/http.ts`, configured for the Laravel Sanctum SPA cookie flow.
- Tailwind CSS 4 through `@tailwindcss/vite`.
- Node's built-in test runner validates the route and page stylesheet mapping; no test dependency is required. No linter is configured because the package registry was unavailable during this work.

## 3. Application areas

The router separates four product areas through route groups and layouts:

1. **Public website** — visitor-facing marketing and legal pages; `PublicLayout`.
2. **Authentication and onboarding** — authentication entry pages, company setup, and company selection; `AuthLayout` is used as the current simple shell for both.
3. **Company CRM** — shared pages for all company roles; `CompanyLayout`. Admin, Manager, and Employee do not receive duplicated page trees.
4. **Platform administration** — Super Admin-only product area; separate `PlatformLayout` and `/platform` route prefix.

System error pages use no area layout so a public, company, or platform shell is not accidentally imposed on them.

## 4. Page inventory and route table

Every route below is registered and lazy-loads its page component. Unless called out as retained behavior, the page is a scaffold that states its feature is not implemented. Dynamic IDs are route parameters, not authorization checks.

### Public website

All pages use `PublicLayout` and are in `src/features/website/`.

| Page | Route | Page component |
|---|---|---|
| Home | `/` | `home/pages/HomePage.vue` |
| Features | `/features` | `features/pages/FeaturesPage.vue` |
| Solutions | `/solutions` | `solutions/pages/SolutionsPage.vue` |
| Pricing | `/pricing` | `pricing/pages/PricingPage.vue` |
| About | `/about` | `about/pages/AboutPage.vue` |
| Contact | `/contact` | `contact/pages/ContactPage.vue` |
| Terms and Conditions | `/terms` | `legal/pages/TermsPage.vue` |
| Privacy Policy | `/privacy` | `legal/pages/PrivacyPage.vue` |

The existing home page content is retained. Website-specific header/footer components are in `features/website/shared/components/`; no unsupported marketing claims or testimonials were added.

### Authentication

Authentication pages use `AuthLayout` and are in `src/features/auth/pages/`. They do not submit forms or simulate authentication.

| Page | Route | Page component |
|---|---|---|
| Login | `/login` | `LoginPage.vue` |
| Register | `/register` | `RegisterPage.vue` |
| Forgot Password | `/forgot-password` | `ForgotPasswordPage.vue` |
| Reset Password | `/reset-password` | `ResetPasswordPage.vue` |
| Email Verification | `/verify-email` | `VerifyEmailPage.vue` |
| Invitation Acceptance | `/invitations/accept` | `AcceptInvitationPage.vue` |

### Onboarding and company selection

These authenticated flows use the current `AuthLayout` shell and live in `src/features/onboarding/pages/`.

| Page | Route | Page component |
|---|---|---|
| Company Setup | `/onboarding/company` | `CompanySetupPage.vue` |
| Company Selection | `/select-company` | `CompanySelectionPage.vue` |

### Company CRM

All pages use `CompanyLayout`. Each feature owns its route page under `src/features/<feature>/pages/`.

| Page | Route | Page component |
|---|---|---|
| Dashboard | `/app/dashboard` | `dashboard/pages/DashboardPage.vue` |
| Customers | `/app/customers` | `customers/pages/CustomersIndexPage.vue` |
| Create Customer | `/app/customers/create` | `customers/pages/CustomerCreatePage.vue` |
| Customer Details | `/app/customers/:customerId` | `customers/pages/CustomerDetailsPage.vue` |
| Edit Customer | `/app/customers/:customerId/edit` | `customers/pages/CustomerEditPage.vue` |
| Leads | `/app/leads` | `leads/pages/LeadsIndexPage.vue` |
| Create Lead | `/app/leads/create` | `leads/pages/LeadCreatePage.vue` |
| Lead Details | `/app/leads/:leadId` | `leads/pages/LeadDetailsPage.vue` |
| Edit Lead | `/app/leads/:leadId/edit` | `leads/pages/LeadEditPage.vue` |
| Deals | `/app/deals` | `deals/pages/DealsIndexPage.vue` |
| Create Deal | `/app/deals/create` | `deals/pages/DealCreatePage.vue` |
| Deal Details | `/app/deals/:dealId` | `deals/pages/DealDetailsPage.vue` |
| Edit Deal | `/app/deals/:dealId/edit` | `deals/pages/DealEditPage.vue` |
| Deal Pipeline | `/app/deals/pipeline` | `deals/pages/DealPipelinePage.vue` |
| Tasks | `/app/tasks` | `tasks/pages/TasksIndexPage.vue` |
| Create Task | `/app/tasks/create` | `tasks/pages/TaskCreatePage.vue` |
| Task Details | `/app/tasks/:taskId` | `tasks/pages/TaskDetailsPage.vue` |
| Edit Task | `/app/tasks/:taskId/edit` | `tasks/pages/TaskEditPage.vue` |
| Calendar | `/app/calendar` | `calendar/pages/CalendarPage.vue` |
| Activities | `/app/activities` | `activities/pages/ActivitiesIndexPage.vue` |
| Activity Details | `/app/activities/:activityId` | `activities/pages/ActivityDetailsPage.vue` |
| Employees | `/app/employees` | `employees/pages/EmployeesIndexPage.vue` |
| Employee Details | `/app/employees/:employeeId` | `employees/pages/EmployeeDetailsPage.vue` |
| Teams | `/app/teams` | `teams/pages/TeamsIndexPage.vue` |
| Create Team | `/app/teams/create` | `teams/pages/TeamCreatePage.vue` |
| Team Details | `/app/teams/:teamId` | `teams/pages/TeamDetailsPage.vue` |
| Edit Team | `/app/teams/:teamId/edit` | `teams/pages/TeamEditPage.vue` |
| Roles and Permissions | `/app/roles` | `roles/pages/RolesIndexPage.vue` |
| Create Role | `/app/roles/create` | `roles/pages/RoleCreatePage.vue` |
| Role Details | `/app/roles/:roleId` | `roles/pages/RoleDetailsPage.vue` |
| Edit Role | `/app/roles/:roleId/edit` | `roles/pages/RoleEditPage.vue` |
| Reports | `/app/reports` | `reports/pages/ReportsIndexPage.vue` |
| Sales Reports | `/app/reports/sales` | `reports/pages/SalesReportsPage.vue` |
| Employee Reports | `/app/reports/employees` | `reports/pages/EmployeeReportsPage.vue` |
| Notifications | `/app/notifications` | `notifications/pages/NotificationsIndexPage.vue` |
| Settings | `/app/settings` | `settings/pages/SettingsIndexPage.vue` |
| Company Settings | `/app/settings/company` | `settings/pages/CompanySettingsPage.vue` |
| General Settings | `/app/settings/general` | `settings/pages/GeneralSettingsPage.vue` |
| Subscription Settings | `/app/settings/subscription` | `settings/pages/SubscriptionSettingsPage.vue` |

Employees represent company memberships, not separate global accounts. Company subscription settings are distinct from platform subscription administration.

### Platform administration

All platform pages use `PlatformLayout` and live under `src/features/platform/<feature>/pages/`.

| Page | Route | Page component |
|---|---|---|
| Platform Dashboard | `/platform/dashboard` | `dashboard/pages/PlatformDashboardPage.vue` |
| Companies | `/platform/companies` | `companies/pages/PlatformCompaniesIndexPage.vue` |
| Company Details | `/platform/companies/:companyId` | `companies/pages/PlatformCompanyDetailsPage.vue` |
| Users | `/platform/users` | `users/pages/PlatformUsersIndexPage.vue` |
| User Details | `/platform/users/:userId` | `users/pages/PlatformUserDetailsPage.vue` |
| Subscriptions | `/platform/subscriptions` | `subscriptions/pages/SubscriptionsIndexPage.vue` |
| Subscription Details | `/platform/subscriptions/:subscriptionId` | `subscriptions/pages/SubscriptionDetailsPage.vue` |
| Plans | `/platform/plans` | `plans/pages/PlansIndexPage.vue` |
| Create Plan | `/platform/plans/create` | `plans/pages/PlanCreatePage.vue` |
| Plan Details | `/platform/plans/:planId` | `plans/pages/PlanDetailsPage.vue` |
| Edit Plan | `/platform/plans/:planId/edit` | `plans/pages/PlanEditPage.vue` |
| Activity Logs | `/platform/activity-logs` | `activity-logs/pages/PlatformActivityLogsPage.vue` |
| Platform Settings | `/platform/settings` | `settings/pages/PlatformSettingsIndexPage.vue` |
| General Platform Settings | `/platform/settings/general` | `settings/pages/PlatformGeneralSettingsPage.vue` |

### System routes

These pages are in `src/features/system/pages/` and do not inherit an application-area layout.

| Page | Route | Page component |
|---|---|---|
| Forbidden | `/forbidden` | `ForbiddenPage.vue` |
| Server Error | `/server-error` | `ServerErrorPage.vue` |
| Not Found | `/:pathMatch(.*)*` | `NotFoundPage.vue` |

The existing not-found content is retained and moved from `app/pages/`; there is no duplicate 404 page.

## 5. Folder and file responsibilities

```text
frontend/src/
├── app/
│   ├── App.vue
│   ├── main.ts
│   ├── layouts/                 # Public, auth, company, platform shells
│   ├── router/
│   │   ├── index.ts             # Router assembly/history/scroll behavior
│   │   ├── routes/              # Public, auth, onboarding, company, platform, system
│   │   └── types/router.d.ts    # Route meta types
│   └── styles/
│       ├── main.css             # Tailwind and global stylesheet entry
│       ├── tokens.css           # Tailwind 4 theme/design tokens
│       ├── theme.css            # Semantic theme aliases
│       ├── base.css             # Document foundations; Preflight is the reset
│       ├── typography.css       # Global type defaults
│       └── accessibility.css    # Focus and reduced-motion foundations
├── features/
│   ├── website/                 # Public pages and website-only components
│   │   └── shared/components/   # WebsiteHeader and WebsiteFooter
│   ├── company-shell/           # Company navigation and header
│   ├── platform-shell/          # Separate platform navigation and header
│   ├── auth/                    # Auth page scaffolds
│   ├── onboarding/              # Company setup/selection page scaffolds
│   ├── dashboard/ customers/ leads/ deals/ tasks/
│   ├── calendar/ activities/ employees/ teams/ roles/
│   ├── reports/ notifications/ settings/
│   ├── system/                  # Shared error pages
│   └── platform/                # Platform-only page scaffolds by module
└── shared/
    ├── api/http.ts              # Shared Axios instance
    ├── composables/
    │   └── useResponsiveSidebar.ts # Shared drawer focus, scroll, and viewport behavior
    └── components/
        ├── feedback/FeaturePlaceholder.vue
        ├── navigation/          # AppBreadcrumbs and AppIcon
        └── ui/                  # AppButton and AppCard
```

Create feature-local `components/`, `composables/`, `services/`, `types/`, and `styles/` only when a feature has real implementation that needs them. The current modules do not have empty placeholder folders. The single shared page scaffold is a semantic, reusable presentation for unimplemented routes; feature behavior belongs in its feature module.

Static brand assets remain in `frontend/public/images/icons/`, grouped by purpose, and are referenced with root-relative URLs. The root `/favicon.svg` remains the browser favicon. See [FRONTEND.md](FRONTEND.md) for the asset convention.

## 6. Layout architecture

- `app/layouts/PublicLayout.vue` owns the public site shell and renders one `WebsiteHeader`, a main content outlet, and one `WebsiteFooter`. The website-only components remain in `features/website/shared/components/`.
- `app/layouts/AuthLayout.vue` provides the centered authentication shell, brand link, and minimal legal links. Onboarding routes use this same shell; a separate onboarding layout is not justified yet.
- `app/layouts/CompanyLayout.vue` owns one `CompanySidebar` and one `CompanyHeader`, and renders page content in its main region. Their implementations are `features/company-shell/components/CompanySidebar.vue` and `CompanyHeader.vue`; the disabled integration point for the future authenticated workspace selector is `CompanyWorkspaceSwitcher.vue` in that folder.
- `app/layouts/PlatformLayout.vue` owns a distinct `PlatformSidebar` and `PlatformHeader` from `features/platform-shell/components/`. Platform navigation is not shared with company navigation.
- `shared/components/navigation/AppBreadcrumbs.vue` builds a hierarchy from same-layout route records whose paths are ancestors of the current path. It uses route titles and supports a `breadcrumbTitle` metadata override for a record-specific label when that data is available.
- `shared/components/navigation/AppIcon.vue` supplies the consistent, package-free line icons used by the shell navigation.

`App.vue` keeps the existing route-module architecture: each lazy-loaded route declares typed `layout` metadata, and the root `RouterView` renders that page inside the selected layout. The same layout component remains selected while navigating between routes in the same area, so the shell is not keyed or recreated per page. System routes use `layout: 'none'` and render without an area shell. This metadata controls presentation only; it does not authorize a request.

### Shell behavior and boundaries

- Public navigation collapses into an accessible mobile menu; the public footer follows the page content and stays at the bottom on short pages.
- Authentication and onboarding share the focused auth shell without public marketing navigation or CRM sidebars.
- Company and Platform shells each have independent navigation, headers, and collapse state. Their shared responsive-sidebar composable handles Escape, backdrop and route close, focus transfer/trapping/restoration, body scroll locking, and viewport changes. Desktop sidebars remain visible and can collapse to an icon rail; the two navigation systems remain separate.
- Company navigation is grouped into Overview, Sales, Work Management, Organization, Insights, and Workspace. Platform navigation reflects only the currently registered platform routes.
- Company and platform headers render centralized breadcrumbs. Pages continue to own their feature content; the shared placeholder and home page do not render duplicate application shells.
- No marketing footer is added to Company or Platform layouts.
- There is no authenticated company/session/permission state or company-switching API yet. The company shell therefore does not fabricate a company name, role, user identity, or permission-filtered navigation. The workspace context is clearly identified as an API integration dependency. All routes are currently visible in their area; Laravel authorization and tenant-scoped queries remain mandatory when the APIs are implemented.
- Global search, notification data, profile menus, and logout actions are not simulated. The company header links to the existing notification route; the remaining controls await real API/session contracts.

`CompanyLayout` and `PlatformLayout` use local Vue state for collapse and mobile drawer behavior. No Pinia store or persistent preference is needed for this transient UI state. Route `access` metadata remains separate from layout selection and is not currently guarded.

## 7. CSS architecture and design tokens

Tailwind utility classes are the default for component/page styles. `main.css` imports Tailwind CSS 4 followed by the `tokens.css`, `theme.css`, `base.css`, `typography.css`, and `accessibility.css` layers. `tokens.css` is the single source of design tokens; `theme.css` maps semantic UI roles to those values. Tailwind Preflight supplies the reset, while base, typography, and accessibility rules each have a distinct responsibility. See [STYLE_ARCHITECTURE.md](STYLE_ARCHITECTURE.md) for the complete styling conventions and route-by-route styling ownership.

There is no `components.css` because shared controls use Tailwind classes in their Vue components. Use `<style scoped>` for component-specific CSS; add a feature-local stylesheet only when multiple components in that feature share substantial custom styles. Do not make feature styles global or duplicate Tailwind utility rules.

## 8. Shared component rules

`shared/` is for behavior or presentation used across application areas. It currently contains the Axios transport, `FeaturePlaceholder.vue`, `AppButton.vue`, `AppCard.vue`, `AppBreadcrumbs.vue`, `AppIcon.vue`, and the responsive sidebar composable. These abstractions have concrete consumers. Website header/footer remain in `features/website/shared/components/` because they are website-specific. Customer tables/forms, CRM navigation, and platform widgets belong with their feature/area until there is demonstrated cross-area reuse.

### Implemented shared UI APIs

- `AppButton.vue`: typed `variant`, `size`, `type`, `disabled`, and `loading` props; emits the native click event; exposes `leading`, default, and `trailing` slots. Workspace header controls use it.
- `AppCard.vue`: typed semantic `as` (`section`, `div`, or `article`) and `padding` props; forwards standard HTML attributes and content through its root and default slot. Home and the shared scaffold use it.
- `AppIcon.vue`: `AppIconName` is inferred from the local SVG path registry; invalid names are compile-time errors. Decorative use is hidden from assistive technology; optional `label` makes the icon meaningful.

## 9. Feature conventions and naming

- Group each real module by feature; keep its pages, feature-specific components, composables, API service, types, and styles together.
- Use descriptive `PascalCase` component names and page names ending in `Page.vue`.
- Name TypeScript modules descriptively, for example `customer.types.ts`, `customerService.ts`, and `useCustomers.ts`.
- Use `shared/` only for cross-feature code; do not make a giant app-wide API service.
- Avoid vague file names, empty module folders, and speculative abstraction layers.
- Company roles share the same CRM pages. Backend permissions determine which operations are allowed.

## 10. Router, metadata, and guards

`app/router/index.ts` creates the history router and combines route arrays from `app/router/routes/`. Page imports are lazy. Route names are area-qualified (`website.*`, `auth.*`, `company.*`, `platform.*`, `system.*`). The deal pipeline is a static route alongside dynamic deal routes; Vue Router ranks the static path specifically.

Route metadata currently declares `layout`, `access`, and `title`. `access` records the intended area (`public`, `guest`, `authenticated`, `company`, or `platform`); **no guard enforces it yet**. There is no `guards/` directory because a guard that pretends to authorize without real session and membership state would be misleading. When backend auth contracts exist, place real guards under `app/router/guards/`, connect them to a session/company store, and continue to rely on backend authorization for security. Do not treat a route guard or hidden navigation item as tenant isolation.

## 11. Pinia state

Pinia is installed once from `app/main.ts`; no store currently exists. When real API state is available, put shared app-level stores under `app/stores/`, such as authentication/session and selected company context. Keep feature-specific state in its feature if it is not shared. Avoid duplicating the same server state between Pinia and feature composables. Do not add fake users, roles, or session state.

## 12. API and service organization

The existing `shared/api/http.ts` remains the shared Axios transport and retains the configured API base URL, credentials, XSRF support, and JSON headers. Keep CSRF initialization separate from ordinary API calls. Feature APIs belong inside their feature, for example `features/customers/services/customerService.ts`; platform services belong inside platform modules. No feature service is currently present because no backend feature endpoint exists. Do not use fake responses or a monolithic CRM API service.

## 13. Authentication and authorization integration

The backend has Sanctum SPA cookie infrastructure prepared, but no login/register/reset endpoints. The current page scaffolds do not authenticate, send fake responses, or secure routes. When endpoints are defined, add a real auth service and session store, initialize the Sanctum CSRF cookie before state-changing requests, and add guards based on verified API session and company membership state. Company and platform access must still be enforced by Laravel policies and tenant scoping. See [SPA_AUTHENTICATION_SETUP.md](SPA_AUTHENTICATION_SETUP.md).

## 14. Adding pages and modules

1. Confirm the backend/API contract and access area before building a page.
2. Add the page under its feature's `pages/` directory and register a lazy-loaded route in the appropriate `app/router/routes/*.routes.ts` file.
3. Set the correct layout and descriptive route name; add real guard integration only when auth/company/platform state is implemented.
4. Keep reusable feature pieces local. Promote a component/service/composable to `shared/` only after a second real consumer exists.
5. Add feature-specific types, service, composables, styles, and tests only when required by real behavior.
6. For data pages, use backend authorization and tenant scoping; frontend navigation visibility is not a security check.
7. Do not leave a scaffold that appears functional: avoid fake data, fake forms, and invented metrics.

## 15. Quality checks

`npm run build` runs `vue-tsc -b` before the Vite production build. `npm test` uses Node's built-in test runner to verify the 72 route names/paths, page component imports, and one-to-one non-empty page stylesheet mapping. ESLint is not configured; installing it was blocked by an unavailable package registry. No unit/component test framework is installed.

## 16. Known follow-up work

- Implement backend-backed login/session state, company selection, and actual route guards.
- Add feature services/forms/components as API contracts become available.
- Decide whether onboarding needs a layout distinct from `AuthLayout`.
- Add API-backed state/services and, when the package registry is available, an ESLint flat configuration compatible with Vue and TypeScript. Add component-level tests if the project adopts a test framework.
