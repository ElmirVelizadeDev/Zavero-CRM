<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="flex min-h-screen items-center justify-center px-6 py-16">
    <section class="max-w-lg text-center" aria-labelledby="not-found-title">
      <p class="text-sm font-semibold tracking-wide text-zavero-primary uppercase">404 error</p>
      <h1 id="not-found-title" class="mt-3 text-3xl font-semibold tracking-tight text-zavero-text">
        This page could not be found.
      </h1>
      <p class="mt-4 leading-7 text-zavero-text/75">
        The address may be incorrect, or the page may have moved.
      </p>
      <RouterLink
        to="/"
        class="mt-7 inline-flex min-h-11 items-center justify-center rounded-lg bg-zavero-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zavero-secondary"
      >
        Return home
      </RouterLink>
    </section>
  </main>
</template>
