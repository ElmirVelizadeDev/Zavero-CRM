<script setup lang="ts">
import PlatformHeader from '@/features/platform-shell/components/PlatformHeader.vue'
import PlatformSidebar from '@/features/platform-shell/components/PlatformSidebar.vue'
import { useResponsiveSidebar } from '@/shared/composables/useResponsiveSidebar'

const { collapsed, mobileOpen, mobileViewport, closeMobileNavigation, toggleNavigation } = useResponsiveSidebar('platform-sidebar')
</script>

<template>
  <div class="min-h-screen bg-zavero-background">
    <div class="flex min-h-screen">
      <PlatformSidebar v-if="!mobileViewport || mobileOpen" :collapsed="collapsed && !mobileOpen" :mobile-open="mobileOpen" @close="closeMobileNavigation" />
      <div class="min-w-0 flex-1">
        <div :inert="mobileOpen || undefined">
          <PlatformHeader :collapsed="collapsed" :mobile-open="mobileOpen" @toggle-sidebar="toggleNavigation" />
          <main id="main-content" class="min-h-[calc(100vh-var(--zavero-header-height))] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <slot />
          </main>
        </div>
      </div>
    </div>
  </div>
</template>
