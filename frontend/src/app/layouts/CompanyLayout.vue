<script setup lang="ts">
import CompanyHeader from '@/features/company-shell/components/CompanyHeader.vue'
import CompanySidebar from '@/features/company-shell/components/CompanySidebar.vue'
import { useResponsiveSidebar } from '@/shared/composables/useResponsiveSidebar'

const { collapsed, mobileOpen, mobileViewport, closeMobileNavigation, toggleNavigation } = useResponsiveSidebar('company-sidebar')
</script>

<template>
  <div class="min-h-screen bg-zavero-background">
    <div class="flex min-h-screen">
      <CompanySidebar v-if="!mobileViewport || mobileOpen" :collapsed="collapsed && !mobileOpen" :mobile-open="mobileOpen" @close="closeMobileNavigation" />
      <div class="min-w-0 flex-1">
        <div :inert="mobileOpen || undefined">
          <CompanyHeader :collapsed="collapsed" :mobile-open="mobileOpen" @toggle-sidebar="toggleNavigation" />
          <main id="main-content" class="min-h-[calc(100vh-var(--zavero-header-height))] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <slot />
          </main>
        </div>
      </div>
    </div>
  </div>
</template>
