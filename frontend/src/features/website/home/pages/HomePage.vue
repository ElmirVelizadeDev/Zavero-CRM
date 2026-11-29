<template>
  <section class="website-home-page">
    <AppCard as="section" padding="lg" class="website-home-page__panel" aria-labelledby="welcome-title">
      <p class="mb-3 text-eyebrow font-semibold tracking-wide text-zavero-primary uppercase">
        Zavero CRM
      </p>
      <h1 id="welcome-title" class="text-page-title tracking-tight text-zavero-text sm:text-4xl">
        Your workspace starts here.
      </h1>
      <p class="mt-4 max-w-xl text-page-description text-zavero-muted">
        The application foundation is ready. Your CRM workspace will take shape here as features are added.
      </p>
    </AppCard>
  </section>
</template>

<script setup lang="ts">
import AppCard from '@/shared/components/ui/AppCard.vue'
import '../styles/home-page.css'
</script>
