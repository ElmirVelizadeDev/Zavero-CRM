import { createRouter, createWebHistory } from 'vue-router'
import { authRoutes } from '@/app/router/routes/auth.routes'
import { companyRoutes } from '@/app/router/routes/company.routes'
import { onboardingRoutes } from '@/app/router/routes/onboarding.routes'
import { platformRoutes } from '@/app/router/routes/platform.routes'
import { publicRoutes } from '@/app/router/routes/public.routes'
import { systemRoutes } from '@/app/router/routes/system.routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...publicRoutes,
    ...authRoutes,
    ...onboardingRoutes,
    ...companyRoutes,
    ...platformRoutes,
    ...systemRoutes,
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
