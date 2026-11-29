<script setup lang="ts">
import WebsiteFooter from '@/features/website/shared/components/WebsiteFooter.vue'
import WebsiteHeader from '@/features/website/shared/components/WebsiteHeader.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <WebsiteHeader />
    <main id="main-content" class="flex-1">
      <slot />
    </main>
    <WebsiteFooter />
  </div>
</template>
