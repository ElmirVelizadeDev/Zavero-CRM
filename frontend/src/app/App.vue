<script setup lang="ts">
import type { Component } from 'vue'
import { RouterView, type RouteMeta } from 'vue-router'
import AuthLayout from '@/app/layouts/AuthLayout.vue'
import CompanyLayout from '@/app/layouts/CompanyLayout.vue'
import PlatformLayout from '@/app/layouts/PlatformLayout.vue'
import PublicLayout from '@/app/layouts/PublicLayout.vue'

type LayoutName = Exclude<NonNullable<RouteMeta['layout']>, 'none'>

const layouts: Record<LayoutName, Component> = {
  website: PublicLayout,
  auth: AuthLayout,
  company: CompanyLayout,
  platform: PlatformLayout,
}

</script>

<template>
  <RouterView v-slot="{ Component: Page, route: currentRoute }">
    <component :is="layouts[currentRoute.meta.layout]" v-if="currentRoute.meta.layout && currentRoute.meta.layout !== 'none'">
      <component :is="Page" />
    </component>
    <component :is="Page" v-else />
  </RouterView>
</template>
