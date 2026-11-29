<script setup lang="ts">
import { RouterLink } from 'vue-router'

const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="mt-auto border-t border-zavero-border bg-zavero-surface">
    <div class="mx-auto grid max-w-7xl gap-9 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
      <div class="max-w-sm">
        <RouterLink to="/" class="inline-flex rounded-md" aria-label="Zavero CRM home">
          <img src="/images/icons/primary-logos/zavero-logo-primary.svg" alt="Zavero CRM" class="h-8 w-auto" />
        </RouterLink>
        <p class="mt-4 text-sm leading-6 text-zavero-text/65">A shared workspace for customer relationships and day-to-day sales work.</p>
      </div>

      <nav aria-label="Product links">
        <h2 class="text-sm font-semibold text-zavero-text">Product</h2>
        <ul class="mt-3 space-y-2 text-sm text-zavero-text/65">
          <li><RouterLink to="/features" class="hover:text-zavero-primary">Features</RouterLink></li>
          <li><RouterLink to="/solutions" class="hover:text-zavero-primary">Solutions</RouterLink></li>
          <li><RouterLink to="/pricing" class="hover:text-zavero-primary">Pricing</RouterLink></li>
        </ul>
      </nav>

      <nav aria-label="Company and legal links">
        <h2 class="text-sm font-semibold text-zavero-text">Company & legal</h2>
        <ul class="mt-3 space-y-2 text-sm text-zavero-text/65">
          <li><RouterLink to="/about" class="hover:text-zavero-primary">About</RouterLink></li>
          <li><RouterLink to="/contact" class="hover:text-zavero-primary">Contact</RouterLink></li>
          <li><RouterLink to="/terms" class="hover:text-zavero-primary">Terms</RouterLink></li>
          <li><RouterLink to="/privacy" class="hover:text-zavero-primary">Privacy</RouterLink></li>
        </ul>
      </nav>
    </div>
    <div class="border-t border-zavero-border">
      <p class="mx-auto max-w-7xl px-4 py-4 text-xs text-zavero-text/55 sm:px-6 lg:px-8">© {{ currentYear }} Zavero CRM</p>
    </div>
  </footer>
</template>
