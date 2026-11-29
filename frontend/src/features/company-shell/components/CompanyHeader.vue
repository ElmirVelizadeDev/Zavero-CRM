<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AppBreadcrumbs from '@/shared/components/navigation/AppBreadcrumbs.vue'
import AppIcon from '@/shared/components/navigation/AppIcon.vue'
import AppButton from '@/shared/components/ui/AppButton.vue'

defineProps<{ collapsed: boolean; mobileOpen: boolean }>()
const emit = defineEmits<{ toggleSidebar: [event: MouseEvent] }>()
</script>

<template>
  <header class="sticky top-0 z-[var(--zavero-z-header)] flex min-h-[var(--zavero-header-height)] items-center gap-3 border-b border-zavero-border bg-zavero-surface/95 px-4 backdrop-blur sm:px-6">
    <AppButton
      type="button"
      variant="ghost"
      size="icon"
      class="md:hidden"
      :aria-label="mobileOpen ? 'Close navigation' : 'Open navigation'"
      aria-controls="company-sidebar"
      :aria-expanded="mobileOpen"
      @click="emit('toggleSidebar', $event)"
    >
      <template #leading><AppIcon :name="mobileOpen ? 'close' : 'menu'" /></template>
    </AppButton>
    <AppButton
      type="button"
      variant="ghost"
      size="icon"
      class="hidden md:inline-flex"
      :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      aria-controls="company-sidebar"
      :aria-expanded="!collapsed"
      @click="emit('toggleSidebar', $event)"
    >
      <template #leading><AppIcon name="menu" /></template>
    </AppButton>
    <div class="min-w-0 flex-1">
      <AppBreadcrumbs />
    </div>
    <RouterLink
      to="/app/notifications"
      class="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-zavero-text/65 transition-colors hover:bg-zavero-background hover:text-zavero-primary focus-visible:outline-zavero-primary"
      aria-label="Notifications"
    >
      <AppIcon name="bell" />
    </RouterLink>
    <span class="hidden text-xs font-medium text-zavero-text/55 lg:block">Company workspace</span>
  </header>
</template>
