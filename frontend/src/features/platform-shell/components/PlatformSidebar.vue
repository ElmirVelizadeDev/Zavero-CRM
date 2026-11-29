<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AppIcon from '@/shared/components/navigation/AppIcon.vue'
import type { AppIconName } from '@/shared/components/navigation/AppIcon.vue'

defineProps<{ collapsed: boolean; mobileOpen: boolean }>()
const emit = defineEmits<{ close: [] }>()
const route = useRoute()

const links = [
  { label: 'Dashboard', to: '/platform/dashboard', icon: 'grid', match: 'platform.dashboard' },
  { label: 'Companies', to: '/platform/companies', icon: 'building', match: 'platform.companies.' },
  { label: 'Users', to: '/platform/users', icon: 'users', match: 'platform.users.' },
  { label: 'Subscriptions', to: '/platform/subscriptions', icon: 'briefcase', match: 'platform.subscriptions.' },
  { label: 'Plans', to: '/platform/plans', icon: 'chart', match: 'platform.plans.' },
  { label: 'Activity logs', to: '/platform/activity-logs', icon: 'activity', match: 'platform.activity-logs' },
  { label: 'Settings', to: '/platform/settings', icon: 'settings', match: 'platform.settings.' },
] as const satisfies { label: string; to: string; icon: AppIconName; match: string }[]

const currentName = computed(() => String(route.name ?? ''))
const isCurrent = (match: string) => match.endsWith('.') ? currentName.value.startsWith(match) : currentName.value === match
</script>

<template>
  <button
      v-if="mobileOpen"
      type="button"
      class="fixed inset-0 z-[var(--zavero-z-backdrop)] bg-zavero-text/35 md:hidden"
      aria-label="Close platform navigation"
      @click="emit('close')"
    />
    <aside
      class="fixed inset-y-0 left-0 z-[var(--zavero-z-drawer)] flex h-dvh w-[var(--zavero-sidebar-width-mobile)] -translate-x-full flex-col border-r border-zavero-border bg-zavero-surface transition-[width,transform] duration-[var(--zavero-duration-normal)] md:sticky md:top-0 md:h-screen md:translate-x-0"
      :class="collapsed ? 'md:w-[var(--zavero-sidebar-width-collapsed)]' : 'md:w-[var(--zavero-sidebar-width)]'"
      :style="mobileOpen ? { transform: 'translateX(0)' } : undefined"
      id="platform-sidebar"
      :role="mobileOpen ? 'dialog' : undefined"
      :aria-modal="mobileOpen ? 'true' : undefined"
      tabindex="-1"
      aria-label="Platform administration sidebar"
      @keydown.esc="emit('close')"
    >
      <div class="flex min-h-[var(--zavero-header-height)] items-center gap-3 border-b border-zavero-border px-5">
        <RouterLink to="/platform/dashboard" class="inline-flex min-w-0 rounded-md" aria-label="Platform dashboard" @click="emit('close')">
          <img
            :src="collapsed ? '/images/icons/standalone-symbols/zavero-symbol.svg' : '/images/icons/primary-logos/zavero-logo-primary.svg'"
            alt="Zavero CRM"
            class="h-8 w-auto max-w-full"
          />
        </RouterLink>
      </div>
      <div class="border-b border-zavero-border px-5 py-3">
        <p v-if="!collapsed" class="text-[11px] font-semibold tracking-wide text-zavero-text/50 uppercase">Platform</p>
        <p v-if="!collapsed" class="mt-1 text-sm font-medium text-zavero-text">Administration</p>
        <span v-else class="sr-only">Platform administration</span>
      </div>
      <nav aria-label="Platform navigation" class="flex-1 overflow-y-auto px-3 py-4">
        <ul class="space-y-1">
          <li v-for="link in links" :key="link.to">
            <RouterLink
              :to="link.to"
              class="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm text-zavero-text/75 transition-colors hover:bg-zavero-background hover:text-zavero-text focus-visible:outline-zavero-primary"
              :class="isCurrent(link.match) && 'bg-zavero-primary/10 font-semibold text-zavero-primary'"
              :aria-current="isCurrent(link.match) ? 'page' : undefined"
              :title="collapsed ? link.label : undefined"
              @click="emit('close')"
            >
              <AppIcon :name="link.icon" class="shrink-0" />
              <span v-if="!collapsed" class="truncate">{{ link.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
      <div class="border-t border-zavero-border p-3">
        <p v-if="!collapsed" class="px-3 py-1 text-xs leading-5 text-zavero-text/50">Platform access uses a separate authorization boundary.</p>
        <span v-else class="sr-only">Platform access uses a separate authorization boundary.</span>
      </div>
    </aside>
</template>
