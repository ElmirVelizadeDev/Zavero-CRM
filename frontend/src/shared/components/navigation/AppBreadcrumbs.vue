<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter, type RouteRecordNormalized } from 'vue-router'

const route = useRoute()
const router = useRouter()

const segments = (path: string) => path.split('/').filter(Boolean)

const matchesPrefix = (pattern: string[], actual: string[]) =>
  pattern.length === actual.length &&
  pattern.every((segment, index) => segment.startsWith(':') || segment === actual[index])

const breadcrumbs = computed(() => {
  const currentSegments = segments(route.path)
  const layout = route.meta.layout
  const ancestors = router
    .getRoutes()
    .filter((record) => {
      if (!record.name || record.name === route.name || record.meta.layout !== layout || !record.meta.title) {
        return false
      }

      const pattern = segments(record.path)
      return pattern.length < currentSegments.length && matchesPrefix(pattern, currentSegments.slice(0, pattern.length))
    })
    .sort((left, right) => segments(left.path).length - segments(right.path).length)

  const items: { label: string; to?: string }[] = ancestors.map((record) => ({
    label: record.meta.breadcrumbTitle ?? record.meta.title ?? String(record.name),
    to: resolvePath(record),
  }))

  items.push({
    label: route.meta.breadcrumbTitle ?? route.meta.title ?? 'Current page',
    to: undefined,
  })

  return items
})

function resolvePath(record: RouteRecordNormalized): string {
  if (!record.name) return record.path

  try {
    return router.resolve({ name: record.name, params: route.params }).path
  } catch {
    return record.path
  }
}
</script>

<template>
  <nav aria-label="Breadcrumb">
    <ol class="flex min-w-0 items-center gap-2 text-sm">
      <li v-for="(item, index) in breadcrumbs" :key="`${item.label}-${index}`" class="flex min-w-0 items-center gap-2">
        <span v-if="index > 0" class="text-zavero-text/35" aria-hidden="true">/</span>
        <RouterLink
          v-if="item.to && index < breadcrumbs.length - 1"
          :to="item.to"
          class="truncate rounded-sm text-zavero-text/60 transition-colors hover:text-zavero-primary focus-visible:outline-zavero-primary"
        >
          {{ item.label }}
        </RouterLink>
        <span v-else class="truncate font-medium text-zavero-text" :aria-current="index === breadcrumbs.length - 1 ? 'page' : undefined">
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>
