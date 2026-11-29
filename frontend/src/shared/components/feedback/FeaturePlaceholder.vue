<script setup lang="ts">
import AppCard from '@/shared/components/ui/AppCard.vue'

defineProps<{
  title: string
  description?: string
  pageClass: string
}>()
</script>

<template>
  <div
    class="feature-placeholder mx-auto w-full max-w-[var(--page-content-width,var(--container-reading))] px-4 py-8 sm:px-8 sm:py-10"
    :class="pageClass"
  >
    <AppCard as="section" padding="lg" aria-labelledby="page-title">
      <p class="text-eyebrow font-semibold tracking-wide text-zavero-primary uppercase">Zavero CRM</p>
      <h1 id="page-title" class="mt-3 text-page-title tracking-tight text-zavero-text">
        {{ title }}
      </h1>
      <p class="mt-4 max-w-2xl text-page-description text-zavero-muted">
        {{ description ?? 'This page is an architectural scaffold. Its feature has not been implemented yet.' }}
      </p>
    </AppCard>
  </div>
</template>
