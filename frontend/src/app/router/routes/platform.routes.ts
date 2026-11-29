import type { RouteRecordRaw } from 'vue-router'

export const platformRoutes: RouteRecordRaw[] = [
  {
    path: '/platform/dashboard',
    name: 'platform.dashboard',
    component: () => import('@/features/platform/dashboard/pages/PlatformDashboardPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Platform dashboard' },
  },
  {
    path: '/platform/companies',
    name: 'platform.companies.index',
    component: () => import('@/features/platform/companies/pages/PlatformCompaniesIndexPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Companies' },
  },
  {
    path: '/platform/companies/:companyId',
    name: 'platform.companies.details',
    component: () => import('@/features/platform/companies/pages/PlatformCompanyDetailsPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Company details' },
  },
  {
    path: '/platform/users',
    name: 'platform.users.index',
    component: () => import('@/features/platform/users/pages/PlatformUsersIndexPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Users' },
  },
  {
    path: '/platform/users/:userId',
    name: 'platform.users.details',
    component: () => import('@/features/platform/users/pages/PlatformUserDetailsPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'User details' },
  },
  {
    path: '/platform/subscriptions',
    name: 'platform.subscriptions.index',
    component: () => import('@/features/platform/subscriptions/pages/SubscriptionsIndexPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Subscriptions' },
  },
  {
    path: '/platform/subscriptions/:subscriptionId',
    name: 'platform.subscriptions.details',
    component: () => import('@/features/platform/subscriptions/pages/SubscriptionDetailsPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Subscription details' },
  },
  {
    path: '/platform/plans',
    name: 'platform.plans.index',
    component: () => import('@/features/platform/plans/pages/PlansIndexPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Plans' },
  },
  {
    path: '/platform/plans/create',
    name: 'platform.plans.create',
    component: () => import('@/features/platform/plans/pages/PlanCreatePage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Create plan' },
  },
  {
    path: '/platform/plans/:planId',
    name: 'platform.plans.details',
    component: () => import('@/features/platform/plans/pages/PlanDetailsPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Plan details' },
  },
  {
    path: '/platform/plans/:planId/edit',
    name: 'platform.plans.edit',
    component: () => import('@/features/platform/plans/pages/PlanEditPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Edit plan' },
  },
  {
    path: '/platform/activity-logs',
    name: 'platform.activity-logs',
    component: () => import('@/features/platform/activity-logs/pages/PlatformActivityLogsPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Platform activity logs' },
  },
  {
    path: '/platform/settings',
    name: 'platform.settings.index',
    component: () => import('@/features/platform/settings/pages/PlatformSettingsIndexPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'Platform settings' },
  },
  {
    path: '/platform/settings/general',
    name: 'platform.settings.general',
    component: () => import('@/features/platform/settings/pages/PlatformGeneralSettingsPage.vue'),
    meta: { layout: 'platform', access: 'platform', title: 'General platform settings' },
  },
]
