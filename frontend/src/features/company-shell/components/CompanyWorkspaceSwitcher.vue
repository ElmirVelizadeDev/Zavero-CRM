<script setup lang="ts">
import AppIcon from '@/shared/components/navigation/AppIcon.vue'

defineProps<{ collapsed: boolean }>()
</script>

<template>
  <button
    type="button"
    class="flex min-h-11 w-full items-center gap-3 rounded-xl border border-zavero-border bg-zavero-background/70 px-3 text-left text-zavero-text"
    title="Workspace switching will be enabled when authenticated company membership context is available."
    aria-describedby="workspace-switcher-status"
    disabled
  >
    <AppIcon name="building" class="shrink-0 text-zavero-primary" />
    <span v-if="!collapsed" class="min-w-0 flex-1">
      <span class="block text-[11px] font-semibold tracking-wide text-zavero-text/50 uppercase">Workspace</span>
      <span class="mt-0.5 block truncate text-sm font-medium">Company context unavailable</span>
    </span>
    <span v-if="!collapsed" class="text-zavero-text/45" aria-hidden="true">⌄</span>
    <span id="workspace-switcher-status" class="sr-only">Connect authenticated membership context before enabling company switching.</span>
  </button>
</template>
