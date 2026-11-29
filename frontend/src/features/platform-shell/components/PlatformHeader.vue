<script setup lang="ts">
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
      :aria-label="mobileOpen ? 'Close platform navigation' : 'Open platform navigation'"
      aria-controls="platform-sidebar"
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
      :aria-label="collapsed ? 'Expand platform sidebar' : 'Collapse platform sidebar'"
      aria-controls="platform-sidebar"
      :aria-expanded="!collapsed"
      @click="emit('toggleSidebar', $event)"
    >
      <template #leading><AppIcon name="menu" /></template>
    </AppButton>
    <div class="min-w-0 flex-1">
      <AppBreadcrumbs />
    </div>
    <span class="hidden text-xs font-medium text-zavero-text/55 lg:block">Platform administration</span>
  </header>
</template>
