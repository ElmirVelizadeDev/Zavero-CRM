import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    layout?: 'website' | 'auth' | 'company' | 'platform' | 'none'
    access?: 'public' | 'guest' | 'authenticated' | 'company' | 'platform'
    title?: string
    breadcrumbTitle?: string
  }
}
