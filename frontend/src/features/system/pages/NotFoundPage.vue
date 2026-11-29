<script setup lang="ts">
import { RouterLink } from 'vue-router'
import '../styles/not-found-page.css'
</script>

<template>
  <main class="system-not-found-page">
    <section class="system-not-found-page__content" aria-labelledby="not-found-title">
      <p class="text-eyebrow font-semibold tracking-wide text-zavero-primary uppercase">404 error</p>
      <h1 id="not-found-title" class="mt-3 text-page-title tracking-tight text-zavero-text">
        This page could not be found.
      </h1>
      <p class="mt-4 text-page-description text-zavero-muted">
        The address may be incorrect, or the page may have moved.
      </p>
      <RouterLink
        to="/"
        class="system-not-found-page__action"
      >
        Return home
      </RouterLink>
    </section>
  </main>
</template>
