# Zavero CRM — Style Architecture

## Scope and current implementation

This document describes the implemented global styling foundation and where styling belongs as the existing Vue pages are built out. Tailwind CSS 4 is the primary utility system. The current source has 72 registered lazy-loaded routes and 72 dedicated, imported page stylesheets. The public Home and system Not Found pages retain their own presentation. The other 70 pages currently render shared `FeaturePlaceholder` content, while each page still owns its stylesheet and page-level layout variables. A route entry is not evidence that a CRM page UI is implemented.

## Global stylesheet structure

```text
frontend/src/app/styles/
├── main.css          # Single global entry; Tailwind first, then project CSS layers
├── tokens.css        # Tailwind @theme design tokens and shell dimensions
├── theme.css         # Semantic CSS variable aliases for common surfaces/actions
├── base.css          # Document defaults and media sizing; Tailwind Preflight is the reset
├── typography.css    # Global type defaults and heading/code conventions
└── accessibility.css # Focus-visible, selection, and reduced-motion behavior
```

`main.css` is imported once from the application entry point. Tailwind's built-in Preflight is the reset, so there is no duplicate `reset.css`. Tailwind utilities provide responsive and common layout utilities, so a second utility framework or generic responsive stylesheet is not needed. Add a global stylesheet only when it has a distinct, genuinely shared responsibility.

## Design tokens and theme

`tokens.css` is the single source for theme values and exposes Tailwind utilities through `@theme`. The approved Blue Violet identity is retained:

- Primary `#7161C9`; hover `#5949A7`; secondary `#9185D9`; light accent `#C5C0EB`.
- Background `#F5F4FA`; surface `#FFFFFF`; main text `#25243A`; muted text `#625F75`; border `#E8E5F2`.
- Semantic success, warning, danger, and information foreground/surface colors support future status UI.
- Typography, 4px-based spacing, content widths, control/panel/card radii, restrained shadows, sidebar/header dimensions, stacking levels, and transition durations are centralized.

`theme.css` maps reusable action, focus, disabled, input, card, table, dropdown, and modal semantics to those design values. Components should use semantic `zavero-*` Tailwind tokens or these aliases, rather than repeating raw palette values. No dark theme or additional font dependency is introduced.

## CSS responsibility boundaries

| Layer | Responsibility | Current location/pattern |
|---|---|---|
| Global | Tailwind reset/utilities, design tokens, document and accessibility defaults | `app/styles/` |
| Layout | Application shell positioning, scrolling, responsive navigation | `app/layouts/*.vue` and their shell components |
| Shared component | Reusable cross-area presentation/behavior | Component template utilities; local scoped CSS only if needed |
| Feature | Repeated patterns used within one feature | Keep with the feature when a real pattern exists |
| Page | Unique composition | Corresponding page component; scoped CSS for substantial unique rules |
| Utilities | Common layout, spacing, color, typography, breakpoints | Tailwind CSS 4 classes |

Do not add empty stylesheets or components without real consumers. Keep simple styling in Vue templates with Tailwind classes. Shared `AppButton` and `AppCard` own reusable controls/surfaces; `FeaturePlaceholder` uses the shared card, while workspace headers use the shared button. Use `<style scoped>` for genuinely component-specific rules. Promote a style to global/shared only after real reuse is present. Avoid broad selectors, duplicate Tailwind utilities, unnecessary `@apply`, inline style attributes for normal design choices, and `!important` except the reduced-motion override.

## Layout and shared component ownership

- `PublicLayout.vue` owns public site structure; `WebsiteHeader` and `WebsiteFooter` own their responsive navigation/footer presentation. Public content remains within its page component.
- `AuthLayout.vue` owns the centered identity/form frame shared by auth and onboarding pages. The visual backdrop uses the light surface/background theme without a decorative gradient.
- `CompanyLayout.vue` owns the company shell, main content region, and responsive behavior. `CompanySidebar` and `CompanyHeader` own company navigation and header presentation.
- `PlatformLayout.vue` and its `PlatformSidebar`/`PlatformHeader` own a distinct platform shell. Platform pages must not inherit company-specific navigation styles.
- `AppBreadcrumbs` owns breadcrumb presentation; `AppIcon` owns shared line icon sizing and appearance and constrains names to its icon registry. `AppButton` owns standard button variants, sizes, loading and disabled behavior. `AppCard` owns shared surface presentation. Website-only components remain within the website feature.
- `FeaturePlaceholder.vue` owns shared scaffold content, spacing, and card/typography styling for 70 routes. Each route wrapper imports its own stylesheet and passes a unique `pageClass` prop to the placeholder root. That stylesheet sets the page-level content width; it does not duplicate the shared spacing, card, or typography styling. Home and Not Found retain their own page compositions and stylesheets.

Layout and navigation state is presentation only. It does not implement authorization or business functionality.

Company and Platform layouts use `shared/composables/useResponsiveSidebar.ts` for their repeated drawer mechanics. It transfers and restores focus, traps Tab while the drawer is open, closes on Escape/backdrop/route change, and locks body scrolling. The two layouts retain independent navigation and state instances.

## Page-level styling readiness

The table enumerates every registered route and component from the route modules. All named routes use the shown application layout; `none` means the system page renders outside an area shell. Except Home and Not Found, the current page component delegates its presentation to `FeaturePlaceholder.vue`. Implement future page visuals in the feature page/component where they belong, inheriting only the relevant shell and tokens.

Every page stylesheet lives in the same feature directory as its page component. Representative paths are:

```text
frontend/src/features/
├── website/home/
│   ├── pages/HomePage.vue
│   └── styles/home-page.css
├── customers/
│   ├── pages/CustomersIndexPage.vue
│   └── styles/customers-index-page.css
├── auth/
│   ├── pages/LoginPage.vue
│   └── styles/login-page.css
└── system/
    ├── pages/NotFoundPage.vue
    └── styles/not-found-page.css
```

Each stylesheet is imported directly by its owning page component. The page root uses a unique page class (for example, `website-home-page`, `system-not-found-page`, or `crm-page-login-page`). Placeholder pages pass that class through the explicit `pageClass` prop. Their styles set a page-specific content-width variable consumed by the shared placeholder shell; common spacing remains in the shared component. The Home and Not Found sheets scope selectors under their unique root classes. No route-name checks are used.

| Page | Route | Layout | Current page component | Dedicated page stylesheet |
|---|---|---|---|---|
| Log in | `/login` | `auth` | `frontend/src/features/auth/pages/LoginPage.vue` | `frontend/src/features/auth/styles/login-page.css` |
| Register | `/register` | `auth` | `frontend/src/features/auth/pages/RegisterPage.vue` | `frontend/src/features/auth/styles/register-page.css` |
| Forgot password | `/forgot-password` | `auth` | `frontend/src/features/auth/pages/ForgotPasswordPage.vue` | `frontend/src/features/auth/styles/forgot-password-page.css` |
| Reset password | `/reset-password` | `auth` | `frontend/src/features/auth/pages/ResetPasswordPage.vue` | `frontend/src/features/auth/styles/reset-password-page.css` |
| Verify email | `/verify-email` | `auth` | `frontend/src/features/auth/pages/VerifyEmailPage.vue` | `frontend/src/features/auth/styles/verify-email-page.css` |
| Accept invitation | `/invitations/accept` | `auth` | `frontend/src/features/auth/pages/AcceptInvitationPage.vue` | `frontend/src/features/auth/styles/accept-invitation-page.css` |
| Dashboard | `/app/dashboard` | `company` | `frontend/src/features/dashboard/pages/DashboardPage.vue` | `frontend/src/features/dashboard/styles/dashboard-page.css` |
| Customers | `/app/customers` | `company` | `frontend/src/features/customers/pages/CustomersIndexPage.vue` | `frontend/src/features/customers/styles/customers-index-page.css` |
| Create customer | `/app/customers/create` | `company` | `frontend/src/features/customers/pages/CustomerCreatePage.vue` | `frontend/src/features/customers/styles/customer-create-page.css` |
| Customer details | `/app/customers/:customerId` | `company` | `frontend/src/features/customers/pages/CustomerDetailsPage.vue` | `frontend/src/features/customers/styles/customer-details-page.css` |
| Edit customer | `/app/customers/:customerId/edit` | `company` | `frontend/src/features/customers/pages/CustomerEditPage.vue` | `frontend/src/features/customers/styles/customer-edit-page.css` |
| Leads | `/app/leads` | `company` | `frontend/src/features/leads/pages/LeadsIndexPage.vue` | `frontend/src/features/leads/styles/leads-index-page.css` |
| Create lead | `/app/leads/create` | `company` | `frontend/src/features/leads/pages/LeadCreatePage.vue` | `frontend/src/features/leads/styles/lead-create-page.css` |
| Lead details | `/app/leads/:leadId` | `company` | `frontend/src/features/leads/pages/LeadDetailsPage.vue` | `frontend/src/features/leads/styles/lead-details-page.css` |
| Edit lead | `/app/leads/:leadId/edit` | `company` | `frontend/src/features/leads/pages/LeadEditPage.vue` | `frontend/src/features/leads/styles/lead-edit-page.css` |
| Deals | `/app/deals` | `company` | `frontend/src/features/deals/pages/DealsIndexPage.vue` | `frontend/src/features/deals/styles/deals-index-page.css` |
| Create deal | `/app/deals/create` | `company` | `frontend/src/features/deals/pages/DealCreatePage.vue` | `frontend/src/features/deals/styles/deal-create-page.css` |
| Deal pipeline | `/app/deals/pipeline` | `company` | `frontend/src/features/deals/pages/DealPipelinePage.vue` | `frontend/src/features/deals/styles/deal-pipeline-page.css` |
| Deal details | `/app/deals/:dealId` | `company` | `frontend/src/features/deals/pages/DealDetailsPage.vue` | `frontend/src/features/deals/styles/deal-details-page.css` |
| Edit deal | `/app/deals/:dealId/edit` | `company` | `frontend/src/features/deals/pages/DealEditPage.vue` | `frontend/src/features/deals/styles/deal-edit-page.css` |
| Tasks | `/app/tasks` | `company` | `frontend/src/features/tasks/pages/TasksIndexPage.vue` | `frontend/src/features/tasks/styles/tasks-index-page.css` |
| Create task | `/app/tasks/create` | `company` | `frontend/src/features/tasks/pages/TaskCreatePage.vue` | `frontend/src/features/tasks/styles/task-create-page.css` |
| Task details | `/app/tasks/:taskId` | `company` | `frontend/src/features/tasks/pages/TaskDetailsPage.vue` | `frontend/src/features/tasks/styles/task-details-page.css` |
| Edit task | `/app/tasks/:taskId/edit` | `company` | `frontend/src/features/tasks/pages/TaskEditPage.vue` | `frontend/src/features/tasks/styles/task-edit-page.css` |
| Calendar | `/app/calendar` | `company` | `frontend/src/features/calendar/pages/CalendarPage.vue` | `frontend/src/features/calendar/styles/calendar-page.css` |
| Activities | `/app/activities` | `company` | `frontend/src/features/activities/pages/ActivitiesIndexPage.vue` | `frontend/src/features/activities/styles/activities-index-page.css` |
| Activity details | `/app/activities/:activityId` | `company` | `frontend/src/features/activities/pages/ActivityDetailsPage.vue` | `frontend/src/features/activities/styles/activity-details-page.css` |
| Employees | `/app/employees` | `company` | `frontend/src/features/employees/pages/EmployeesIndexPage.vue` | `frontend/src/features/employees/styles/employees-index-page.css` |
| Employee details | `/app/employees/:employeeId` | `company` | `frontend/src/features/employees/pages/EmployeeDetailsPage.vue` | `frontend/src/features/employees/styles/employee-details-page.css` |
| Teams | `/app/teams` | `company` | `frontend/src/features/teams/pages/TeamsIndexPage.vue` | `frontend/src/features/teams/styles/teams-index-page.css` |
| Create team | `/app/teams/create` | `company` | `frontend/src/features/teams/pages/TeamCreatePage.vue` | `frontend/src/features/teams/styles/team-create-page.css` |
| Team details | `/app/teams/:teamId` | `company` | `frontend/src/features/teams/pages/TeamDetailsPage.vue` | `frontend/src/features/teams/styles/team-details-page.css` |
| Edit team | `/app/teams/:teamId/edit` | `company` | `frontend/src/features/teams/pages/TeamEditPage.vue` | `frontend/src/features/teams/styles/team-edit-page.css` |
| Roles and permissions | `/app/roles` | `company` | `frontend/src/features/roles/pages/RolesIndexPage.vue` | `frontend/src/features/roles/styles/roles-index-page.css` |
| Create role | `/app/roles/create` | `company` | `frontend/src/features/roles/pages/RoleCreatePage.vue` | `frontend/src/features/roles/styles/role-create-page.css` |
| Role details | `/app/roles/:roleId` | `company` | `frontend/src/features/roles/pages/RoleDetailsPage.vue` | `frontend/src/features/roles/styles/role-details-page.css` |
| Edit role | `/app/roles/:roleId/edit` | `company` | `frontend/src/features/roles/pages/RoleEditPage.vue` | `frontend/src/features/roles/styles/role-edit-page.css` |
| Reports | `/app/reports` | `company` | `frontend/src/features/reports/pages/ReportsIndexPage.vue` | `frontend/src/features/reports/styles/reports-index-page.css` |
| Sales reports | `/app/reports/sales` | `company` | `frontend/src/features/reports/pages/SalesReportsPage.vue` | `frontend/src/features/reports/styles/sales-reports-page.css` |
| Employee reports | `/app/reports/employees` | `company` | `frontend/src/features/reports/pages/EmployeeReportsPage.vue` | `frontend/src/features/reports/styles/employee-reports-page.css` |
| Notifications | `/app/notifications` | `company` | `frontend/src/features/notifications/pages/NotificationsIndexPage.vue` | `frontend/src/features/notifications/styles/notifications-index-page.css` |
| Settings | `/app/settings` | `company` | `frontend/src/features/settings/pages/SettingsIndexPage.vue` | `frontend/src/features/settings/styles/settings-index-page.css` |
| Company settings | `/app/settings/company` | `company` | `frontend/src/features/settings/pages/CompanySettingsPage.vue` | `frontend/src/features/settings/styles/company-settings-page.css` |
| General settings | `/app/settings/general` | `company` | `frontend/src/features/settings/pages/GeneralSettingsPage.vue` | `frontend/src/features/settings/styles/general-settings-page.css` |
| Subscription settings | `/app/settings/subscription` | `company` | `frontend/src/features/settings/pages/SubscriptionSettingsPage.vue` | `frontend/src/features/settings/styles/subscription-settings-page.css` |
| Company setup | `/onboarding/company` | `auth` | `frontend/src/features/onboarding/pages/CompanySetupPage.vue` | `frontend/src/features/onboarding/styles/company-setup-page.css` |
| Select a company | `/select-company` | `auth` | `frontend/src/features/onboarding/pages/CompanySelectionPage.vue` | `frontend/src/features/onboarding/styles/company-selection-page.css` |
| Platform dashboard | `/platform/dashboard` | `platform` | `frontend/src/features/platform/dashboard/pages/PlatformDashboardPage.vue` | `frontend/src/features/platform/dashboard/styles/platform-dashboard-page.css` |
| Companies | `/platform/companies` | `platform` | `frontend/src/features/platform/companies/pages/PlatformCompaniesIndexPage.vue` | `frontend/src/features/platform/companies/styles/platform-companies-index-page.css` |
| Company details | `/platform/companies/:companyId` | `platform` | `frontend/src/features/platform/companies/pages/PlatformCompanyDetailsPage.vue` | `frontend/src/features/platform/companies/styles/platform-company-details-page.css` |
| Users | `/platform/users` | `platform` | `frontend/src/features/platform/users/pages/PlatformUsersIndexPage.vue` | `frontend/src/features/platform/users/styles/platform-users-index-page.css` |
| User details | `/platform/users/:userId` | `platform` | `frontend/src/features/platform/users/pages/PlatformUserDetailsPage.vue` | `frontend/src/features/platform/users/styles/platform-user-details-page.css` |
| Subscriptions | `/platform/subscriptions` | `platform` | `frontend/src/features/platform/subscriptions/pages/SubscriptionsIndexPage.vue` | `frontend/src/features/platform/subscriptions/styles/subscriptions-index-page.css` |
| Subscription details | `/platform/subscriptions/:subscriptionId` | `platform` | `frontend/src/features/platform/subscriptions/pages/SubscriptionDetailsPage.vue` | `frontend/src/features/platform/subscriptions/styles/subscription-details-page.css` |
| Plans | `/platform/plans` | `platform` | `frontend/src/features/platform/plans/pages/PlansIndexPage.vue` | `frontend/src/features/platform/plans/styles/plans-index-page.css` |
| Create plan | `/platform/plans/create` | `platform` | `frontend/src/features/platform/plans/pages/PlanCreatePage.vue` | `frontend/src/features/platform/plans/styles/plan-create-page.css` |
| Plan details | `/platform/plans/:planId` | `platform` | `frontend/src/features/platform/plans/pages/PlanDetailsPage.vue` | `frontend/src/features/platform/plans/styles/plan-details-page.css` |
| Edit plan | `/platform/plans/:planId/edit` | `platform` | `frontend/src/features/platform/plans/pages/PlanEditPage.vue` | `frontend/src/features/platform/plans/styles/plan-edit-page.css` |
| Platform activity logs | `/platform/activity-logs` | `platform` | `frontend/src/features/platform/activity-logs/pages/PlatformActivityLogsPage.vue` | `frontend/src/features/platform/activity-logs/styles/platform-activity-logs-page.css` |
| Platform settings | `/platform/settings` | `platform` | `frontend/src/features/platform/settings/pages/PlatformSettingsIndexPage.vue` | `frontend/src/features/platform/settings/styles/platform-settings-index-page.css` |
| General platform settings | `/platform/settings/general` | `platform` | `frontend/src/features/platform/settings/pages/PlatformGeneralSettingsPage.vue` | `frontend/src/features/platform/settings/styles/platform-general-settings-page.css` |
| Home | `/` | `website` | `frontend/src/features/website/home/pages/HomePage.vue` | `frontend/src/features/website/home/styles/home-page.css` |
| Features | `/features` | `website` | `frontend/src/features/website/features/pages/FeaturesPage.vue` | `frontend/src/features/website/features/styles/features-page.css` |
| Solutions | `/solutions` | `website` | `frontend/src/features/website/solutions/pages/SolutionsPage.vue` | `frontend/src/features/website/solutions/styles/solutions-page.css` |
| Pricing | `/pricing` | `website` | `frontend/src/features/website/pricing/pages/PricingPage.vue` | `frontend/src/features/website/pricing/styles/pricing-page.css` |
| About | `/about` | `website` | `frontend/src/features/website/about/pages/AboutPage.vue` | `frontend/src/features/website/about/styles/about-page.css` |
| Contact | `/contact` | `website` | `frontend/src/features/website/contact/pages/ContactPage.vue` | `frontend/src/features/website/contact/styles/contact-page.css` |
| Terms and Conditions | `/terms` | `website` | `frontend/src/features/website/legal/pages/TermsPage.vue` | `frontend/src/features/website/legal/styles/terms-page.css` |
| Privacy Policy | `/privacy` | `website` | `frontend/src/features/website/legal/pages/PrivacyPage.vue` | `frontend/src/features/website/legal/styles/privacy-page.css` |
| Access denied | `/forbidden` | `none` | `frontend/src/features/system/pages/ForbiddenPage.vue` | `frontend/src/features/system/styles/forbidden-page.css` |
| Server error | `/server-error` | `none` | `frontend/src/features/system/pages/ServerErrorPage.vue` | `frontend/src/features/system/styles/server-error-page.css` |
| Page not found | `/:pathMatch(.*)*` | `none` | `frontend/src/features/system/pages/NotFoundPage.vue` | `frontend/src/features/system/styles/not-found-page.css` |

### Feature-specific styling direction

The complete product requirements and proposed content states are in [COMPLETE_PAGE_INVENTORY.md](COMPLETE_PAGE_INVENTORY.md). Those are future design inputs; do not fabricate data or imply a scaffold has working behavior. When implemented:

- **Website**: compose responsive hero, product, pricing, FAQ, contact, and legal content in each page; shared public navigation/footer remain in the website feature.
- **Auth and onboarding**: keep focused, readable form widths and validation/feedback states within the shared auth frame; onboarding may use the same shell until a real visual distinction is needed.
- **Dashboard**: use a responsive widget grid for summaries, charts, activity, tasks, and sales; define chart colors from semantic tokens.
- **Customers and leads**: keep title/actions distinct from search/filter toolbars; use scroll containers for dense tables, clear status badges, pagination and empty/loading/error states.
- **Deals**: allow the pipeline to use a horizontally navigable stage layout where appropriate; retain a clear list/detail presentation at smaller widths.
- **Tasks, calendar, activities**: make dates, priority and status scannable; keep calendar controls and task actions usable on mobile.
- **Employees and teams**: share patterns for identity, membership status, search and assignment while keeping feature-only components local.
- **Roles and permissions**: group permission controls semantically; use a responsive matrix or grouped controls rather than shrinking an unreadable table.
- **Reports**: keep filters and date ranges together, provide chart/table alternatives, and preserve export actions at narrow widths.
- **Notifications and settings**: use clear section headings, form control spacing, save/cancel placement, and confirmation treatment for destructive operations.
- **Company subscription**: present plan, usage, and billing sections distinctly; platform subscription and plan screens use the separate platform shell.
- **Platform administration**: keep platform dashboards, company/user/plan/subscription/log/settings presentations within platform features and avoid company shell styles.
- **System errors**: keep standalone error layouts legible, centered, and responsive without public or CRM navigation.

These are styling patterns only; they do not add routes, feature behavior, data, or UI modules in this task.

## Responsive and accessibility rules

Use Tailwind's default breakpoints consistently (`sm`, `md`, `lg`, `xl`, `2xl`). The existing shell uses the `md` breakpoint for desktop sidebar versus mobile drawer. Start with mobile-safe widths and progressively add grid columns/spacing. Keep focus indicators visible, respect reduced-motion preference, retain semantic headings/landmarks, and avoid hiding important data at narrow widths. Put horizontal scrolling around truly wide data tables rather than on the page. Verify forms, overlays, navigation and controls at mobile, tablet and desktop widths when those interfaces are implemented.

## Adding styles

1. Reuse a token or Tailwind utility for common spacing, typography, color, radius, and responsive behavior.
2. Keep a small one-off rule in the owning Vue component with `<style scoped>` if utility classes are not a good fit.
3. Add `features/<feature>/styles/<page-name>.css` only when that page has a distinct composition or a cohesive set of page-level rules. Name the file after the page in lowercase kebab case and import it from that page's `<script setup>` using a relative import, for example `import '../styles/home-page.css'` from `pages/HomePage.vue`.
4. Give each standalone page stylesheet a unique root class and prefix every selector with it. Use global tokens for shared visual values; do not redefine the brand palette in a page file.
5. Keep a genuinely repeated feature pattern in feature-level CSS or a feature component. Promote it to `shared/` only after multiple real consumers exist.
6. Keep layout, website, company, and platform boundaries distinct; do not copy shell styles into pages.
7. Pages rendering `FeaturePlaceholder.vue` automatically share its styling. Do not add route checks, per-route overrides, or individual CSS files until a page has its own implemented visual composition. When replacing a placeholder, move unique presentation to the page and retain reusable patterns in their actual shared owner.
8. Check imports for existence, check each selector is used by its owning component, and remove obsolete declarations when a page composition changes. Avoid duplicate utility and CSS declarations for the same rule.

## Validation state

The registered route table is derived from the current lazy route definitions. The production build and TypeScript validation are run as part of this styling foundation task. There is no frontend test script or test dependency configured currently. Browser-based responsive visual inspection is reported separately from source/build checks; a successful build alone does not establish visual behavior at each viewport.
