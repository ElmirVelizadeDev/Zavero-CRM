<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import CompanyWorkspaceSwitcher from '@/features/company-shell/components/CompanyWorkspaceSwitcher.vue'
import AppIcon from '@/shared/components/navigation/AppIcon.vue'
import type { AppIconName } from '@/shared/components/navigation/AppIcon.vue'

withDefaults(
  defineProps<{
    collapsed: boolean
    mobileOpen: boolean
  }>(),
  { collapsed: false, mobileOpen: false },
)

const emit = defineEmits<{ close: [] }>()
const route = useRoute()

const groups = [
  {
    label: 'Overview',
    links: [{ label: 'Dashboard', to: '/app/dashboard', icon: 'grid', match: 'company.dashboard' }],
  },
  {
    label: 'Sales',
    links: [
      { label: 'Customers', to: '/app/customers', icon: 'users', match: 'company.customers.' },
      { label: 'Leads', to: '/app/leads', icon: 'user', match: 'company.leads.' },
      { label: 'Deals', to: '/app/deals', icon: 'briefcase', match: 'company.deals.', exclude: 'company.deals.pipeline' },
      { label: 'Pipeline', to: '/app/deals/pipeline', icon: 'chart', match: 'company.deals.pipeline' },
    ],
  },
  {
    label: 'Work management',
    links: [
      { label: 'Tasks', to: '/app/tasks', icon: 'check', match: 'company.tasks.' },
      { label: 'Calendar', to: '/app/calendar', icon: 'calendar', match: 'company.calendar' },
      { label: 'Activities', to: '/app/activities', icon: 'activity', match: 'company.activities.' },
    ],
  },
  {
    label: 'Organization',
    links: [
      { label: 'Employees', to: '/app/employees', icon: 'users', match: 'company.employees.' },
      { label: 'Teams', to: '/app/teams', icon: 'building', match: 'company.teams.' },
      { label: 'Roles & permissions', to: '/app/roles', icon: 'shield', match: 'company.roles.' },
    ],
  },
  {
    label: 'Insights',
    links: [{ label: 'Reports', to: '/app/reports', icon: 'chart', match: 'company.reports.' }],
  },
  {
    label: 'Workspace',
    links: [
      { label: 'Notifications', to: '/app/notifications', icon: 'bell', match: 'company.notifications' },
      { label: 'Settings', to: '/app/settings', icon: 'settings', match: 'company.settings.' },
    ],
  },
] as const satisfies { label: string; links: { label: string; to: string; icon: AppIconName; match: string; exclude?: string }[] }[]

const currentName = computed(() => String(route.name ?? ''))
const isCurrent = (match: string, exclude?: string) =>
  currentName.value !== exclude &&
  (match.endsWith('.') ? currentName.value.startsWith(match) : currentName.value === match)
</script>

<template>
  <button
      v-if="mobileOpen"
      type="button"
      class="fixed inset-0 z-[var(--zavero-z-backdrop)] bg-zavero-text/35 md:hidden"
      aria-label="Close company navigation"
      @click="emit('close')"
    />
    <aside
      class="fixed inset-y-0 left-0 z-[var(--zavero-z-drawer)] flex h-dvh w-[var(--zavero-sidebar-width-mobile)] -translate-x-full flex-col border-r border-zavero-border bg-zavero-surface transition-[width,transform] duration-[var(--zavero-duration-normal)] md:sticky md:top-0 md:h-screen md:translate-x-0"
      :class="[
        collapsed ? 'md:w-[var(--zavero-sidebar-width-collapsed)]' : 'md:w-[var(--zavero-sidebar-width)]',
      ]"
      :style="mobileOpen ? { transform: 'translateX(0)' } : undefined"
      id="company-sidebar"
      :role="mobileOpen ? 'dialog' : undefined"
      :aria-modal="mobileOpen ? 'true' : undefined"
      tabindex="-1"
      aria-label="Company workspace sidebar"
      @keydown.esc="emit('close')"
    >
      <div class="flex min-h-[var(--zavero-header-height)] items-center gap-3 border-b border-zavero-border px-5">
        <RouterLink to="/app/dashboard" class="inline-flex min-w-0 rounded-md" aria-label="Company dashboard" @click="emit('close')">
          <img
            :src="collapsed ? '/images/icons/standalone-symbols/zavero-symbol.svg' : '/images/icons/primary-logos/zavero-logo-primary.svg'"
            alt="Zavero CRM"
            class="h-8 w-auto max-w-full"
          />
        </RouterLink>
      </div>

      <div class="border-b border-zavero-border p-3">
        <CompanyWorkspaceSwitcher :collapsed="collapsed" />
      </div>

      <nav aria-label="Company navigation" class="flex-1 overflow-y-auto px-3 py-4">
        <section v-for="group in groups" :key="group.label" class="mb-5 last:mb-0">
          <h2 v-if="!collapsed" class="mb-2 px-3 text-[11px] font-semibold tracking-wide text-zavero-text/45 uppercase">{{ group.label }}</h2>
          <ul class="space-y-1">
            <li v-for="link in group.links" :key="link.to">
              <RouterLink
                :to="link.to"
                class="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm text-zavero-text/75 transition-colors hover:bg-zavero-background hover:text-zavero-text focus-visible:outline-zavero-primary"
                :class="isCurrent(link.match, 'exclude' in link ? link.exclude : undefined) && 'bg-zavero-primary/10 font-semibold text-zavero-primary'"
                :aria-current="isCurrent(link.match, 'exclude' in link ? link.exclude : undefined) ? 'page' : undefined"
                :title="collapsed ? link.label : undefined"
                @click="emit('close')"
              >
                <AppIcon :name="link.icon" class="shrink-0" />
                <span v-if="!collapsed" class="truncate">{{ link.label }}</span>
              </RouterLink>
            </li>
          </ul>
        </section>
      </nav>

      <div class="border-t border-zavero-border p-3">
        <p v-if="!collapsed" class="px-3 py-1 text-xs leading-5 text-zavero-text/50">Workspace access is verified by the backend.</p>
        <span v-else class="sr-only">Workspace access is verified by the backend.</span>
      </div>
    </aside>
</template>
