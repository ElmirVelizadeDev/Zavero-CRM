import type { RouteRecordRaw } from 'vue-router'

export const authRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'auth.login',
    component: () => import('@/features/auth/pages/LoginPage.vue'),
    meta: { layout: 'auth', access: 'guest', title: 'Log in' },
  },
  {
    path: '/register',
    name: 'auth.register',
    component: () => import('@/features/auth/pages/RegisterPage.vue'),
    meta: { layout: 'auth', access: 'guest', title: 'Register' },
  },
  {
    path: '/forgot-password',
    name: 'auth.forgot-password',
    component: () => import('@/features/auth/pages/ForgotPasswordPage.vue'),
    meta: { layout: 'auth', access: 'guest', title: 'Forgot password' },
  },
  {
    path: '/reset-password',
    name: 'auth.reset-password',
    component: () => import('@/features/auth/pages/ResetPasswordPage.vue'),
    meta: { layout: 'auth', access: 'guest', title: 'Reset password' },
  },
  {
    path: '/verify-email',
    name: 'auth.verify-email',
    component: () => import('@/features/auth/pages/VerifyEmailPage.vue'),
    meta: { layout: 'auth', access: 'authenticated', title: 'Verify email' },
  },
  {
    path: '/invitations/accept',
    name: 'auth.accept-invitation',
    component: () => import('@/features/auth/pages/AcceptInvitationPage.vue'),
    meta: { layout: 'auth', access: 'public', title: 'Accept invitation' },
  },
]
