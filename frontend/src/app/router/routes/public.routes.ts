import type { RouteRecordRaw } from 'vue-router'

export const publicRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'website.home',
    component: () => import('@/features/website/home/pages/HomePage.vue'),
    meta: { layout: 'website', access: 'public', title: 'Home' },
  },
  {
    path: '/features',
    name: 'website.features',
    component: () => import('@/features/website/features/pages/FeaturesPage.vue'),
    meta: { layout: 'website', access: 'public', title: 'Features' },
  },
  {
    path: '/solutions',
    name: 'website.solutions',
    component: () => import('@/features/website/solutions/pages/SolutionsPage.vue'),
    meta: { layout: 'website', access: 'public', title: 'Solutions' },
  },
  {
    path: '/pricing',
    name: 'website.pricing',
    component: () => import('@/features/website/pricing/pages/PricingPage.vue'),
    meta: { layout: 'website', access: 'public', title: 'Pricing' },
  },
  {
    path: '/about',
    name: 'website.about',
    component: () => import('@/features/website/about/pages/AboutPage.vue'),
    meta: { layout: 'website', access: 'public', title: 'About' },
  },
  {
    path: '/contact',
    name: 'website.contact',
    component: () => import('@/features/website/contact/pages/ContactPage.vue'),
    meta: { layout: 'website', access: 'public', title: 'Contact' },
  },
  {
    path: '/terms',
    name: 'website.terms',
    component: () => import('@/features/website/legal/pages/TermsPage.vue'),
    meta: { layout: 'website', access: 'public', title: 'Terms and Conditions' },
  },
  {
    path: '/privacy',
    name: 'website.privacy',
    component: () => import('@/features/website/legal/pages/PrivacyPage.vue'),
    meta: { layout: 'website', access: 'public', title: 'Privacy Policy' },
  },
]
