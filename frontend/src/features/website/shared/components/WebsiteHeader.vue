<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AppIcon from '@/shared/components/navigation/AppIcon.vue'

const route = useRoute()
const mobileOpen = ref(false)
const links = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/features' },
  { label: 'Solutions', to: '/solutions' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

watch(() => route.fullPath, () => { mobileOpen.value = false })
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-zavero-border bg-zavero-surface/95 backdrop-blur">
    <nav aria-label="Public navigation" class="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
      <RouterLink to="/" class="inline-flex shrink-0 rounded-md" aria-label="Zavero CRM home">
        <img
          src="/images/icons/primary-logos/zavero-logo-primary.svg"
          alt="Zavero CRM"
          class="h-8 w-auto sm:h-9"
        />
      </RouterLink>

      <div class="hidden items-center gap-5 text-sm lg:flex">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="rounded-sm text-zavero-text/70 transition-colors hover:text-zavero-primary"
          active-class="font-semibold text-zavero-primary"
        >
          {{ link.label }}
        </RouterLink>
        <RouterLink to="/login" class="ml-2 rounded-sm font-medium text-zavero-text hover:text-zavero-primary">Log in</RouterLink>
        <RouterLink to="/register" class="inline-flex min-h-10 items-center rounded-control bg-zavero-primary px-4 font-semibold text-white transition-colors hover:bg-zavero-primary-hover">Get started</RouterLink>
      </div>

      <div class="flex items-center gap-2 lg:hidden">
        <RouterLink to="/register" class="inline-flex min-h-10 items-center rounded-control bg-zavero-primary px-3 text-sm font-semibold text-white hover:bg-zavero-primary-hover">Get started</RouterLink>
        <button
          type="button"
          class="inline-flex size-10 items-center justify-center rounded-lg text-zavero-text hover:bg-zavero-background focus-visible:outline-zavero-primary"
          :aria-expanded="mobileOpen"
          aria-controls="public-mobile-navigation"
          :aria-label="mobileOpen ? 'Close navigation menu' : 'Open navigation menu'"
          @click="mobileOpen = !mobileOpen"
          @keydown.esc.stop.prevent="mobileOpen = false"
        >
          <AppIcon :name="mobileOpen ? 'close' : 'menu'" />
        </button>
      </div>
    </nav>

    <nav
      id="public-mobile-navigation"
      aria-label="Mobile public navigation"
      :aria-hidden="!mobileOpen"
      :class="[mobileOpen ? 'block' : 'hidden', 'border-t border-zavero-border bg-zavero-surface px-4 py-3 lg:hidden']"
      @keydown.esc.stop.prevent="mobileOpen = false"
    >
      <ul class="mx-auto max-w-7xl space-y-1">
        <li v-for="link in links" :key="link.to">
          <RouterLink
            :to="link.to"
            class="block rounded-lg px-3 py-2.5 text-sm text-zavero-text/75 hover:bg-zavero-background hover:text-zavero-primary"
            active-class="bg-zavero-background font-semibold text-zavero-primary"
          >
            {{ link.label }}
          </RouterLink>
        </li>
        <li class="border-t border-zavero-border pt-2">
          <RouterLink to="/login" class="block rounded-lg px-3 py-2.5 text-sm font-medium text-zavero-text hover:bg-zavero-background">Log in</RouterLink>
        </li>
      </ul>
    </nav>
  </header>
</template>
