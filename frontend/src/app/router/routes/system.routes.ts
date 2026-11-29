import type { RouteRecordRaw } from 'vue-router'

export const systemRoutes: RouteRecordRaw[] = [
  {
    path: '/forbidden',
    name: 'system.forbidden',
    component: () => import('@/features/system/pages/ForbiddenPage.vue'),
    meta: { layout: 'none', access: 'public', title: 'Access denied' },
  },
  {
    path: '/server-error',
    name: 'system.server-error',
    component: () => import('@/features/system/pages/ServerErrorPage.vue'),
    meta: { layout: 'none', access: 'public', title: 'Server error' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'system.not-found',
    component: () => import('@/features/system/pages/NotFoundPage.vue'),
    meta: { layout: 'none', access: 'public', title: 'Page not found' },
  },
]
