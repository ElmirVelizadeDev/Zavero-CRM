<script setup lang="ts">
withDefaults(defineProps<{ as?: 'section' | 'div' | 'article'; padding?: 'sm' | 'md' | 'lg' }>(), {
  as: 'section',
  padding: 'md',
})
</script>

<template>
  <component
    :is="as"
    class="rounded-card border border-zavero-border bg-zavero-surface shadow-card"
    :class="{ 'p-4': padding === 'sm', 'p-6 sm:p-8': padding === 'md', 'p-6 sm:p-10': padding === 'lg' }"
  >
    <slot />
  </component>
</template>
