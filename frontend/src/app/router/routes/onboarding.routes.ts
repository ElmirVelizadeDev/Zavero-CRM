import type { RouteRecordRaw } from 'vue-router'

export const onboardingRoutes: RouteRecordRaw[] = [
  {
    path: '/onboarding/company',
    name: 'onboarding.company-setup',
    component: () => import('@/features/onboarding/pages/CompanySetupPage.vue'),
    meta: { layout: 'auth', access: 'authenticated', title: 'Company setup' },
  },
  {
    path: '/select-company',
    name: 'onboarding.company-selection',
    component: () => import('@/features/onboarding/pages/CompanySelectionPage.vue'),
    meta: { layout: 'auth', access: 'authenticated', title: 'Select a company' },
  },
]
