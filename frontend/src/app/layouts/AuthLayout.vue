<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="flex min-h-screen flex-col bg-zavero-background px-4 py-8 sm:px-6 sm:py-12">
    <main id="main-content" class="m-auto flex w-full max-w-lg flex-col items-center">
      <RouterLink to="/" class="mb-7 rounded-md" aria-label="Zavero CRM home">
        <img
          src="/images/icons/primary-logos/zavero-logo-primary.svg"
          alt="Zavero CRM"
          class="h-10 w-auto sm:h-12"
        />
      </RouterLink>
      <div class="w-full rounded-card border border-zavero-border bg-zavero-surface p-6 shadow-card sm:p-9">
        <slot />
      </div>
      <nav aria-label="Legal links" class="mt-6 flex items-center gap-5 text-xs text-zavero-text/55">
        <RouterLink to="/terms" class="rounded-sm hover:text-zavero-primary">Terms</RouterLink>
        <RouterLink to="/privacy" class="rounded-sm hover:text-zavero-primary">Privacy</RouterLink>
      </nav>
    </main>
  </div>
</template>
