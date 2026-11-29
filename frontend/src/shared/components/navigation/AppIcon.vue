<script setup lang="ts">
const paths = {
  grid: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h6v6h-6z'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M20 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  user: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8'],
  briefcase: ['M3 7h18v13H3z', 'M8 7V4h8v3', 'M3 12h18', 'M10 12v2h4v-2'],
  check: ['m5 12 4 4L19 6'],
  calendar: ['M4 5h16v16H4z', 'M8 3v4', 'M16 3v4', 'M4 10h16'],
  activity: ['M3 12h4l3-8 4 16 3-8h4'],
  shield: ['M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z', 'm9 12 2 2 4-4'],
  chart: ['M3 3v18h18', 'm19 9-5 5-4-4-5 5'],
  bell: ['M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9', 'M10 21h4'],
  settings: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8', 'M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.02a1.7 1.7 0 0 0-1.78.51l-.06.06h-3.4l-.04-.08a1.7 1.7 0 0 0-1.5-1.02 1.7 1.7 0 0 0-1.5 1.02l-.04.08h-3.4l-.06-.06a1.7 1.7 0 0 0-1.78-.51l-.08.02-1.7-2.94.06-.06A1.7 1.7 0 0 0 3.1 15l-.08-.04v-3.4l.08-.04a1.7 1.7 0 0 0 .34-1.88l-.06-.06 1.7-2.94.08.02a1.7 1.7 0 0 0 1.78-.51L7 6.09h3.4l.04.08a1.7 1.7 0 0 0 1.5 1.02 1.7 1.7 0 0 0 1.5-1.02l.04-.08h3.4l.06.06a1.7 1.7 0 0 0 1.78.51l.08-.02 1.7 2.94-.06.06A1.7 1.7 0 0 0 20.8 11l.08.04v3.4z'],
  building: ['M3 21h18', 'M5 21V7l8-4v18', 'M19 21V11l-6-4', 'M9 9v.01', 'M9 12v.01', 'M9 15v.01', 'M9 18v.01'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  close: ['m18 6-12 12', 'm6 6 12 12'],
  chevron: ['m9 18 6-6-6-6'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16', 'm21 21-4.35-4.35'],
  clock: ['M12 8v4l3 2', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0'],
} as const

export type AppIconName = keyof typeof paths

withDefaults(defineProps<{ name: AppIconName; size?: number; label?: string }>(), { size: 20 })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <path v-for="(path, index) in paths[name]" :key="index" :d="path" />
  </svg>
</template>
