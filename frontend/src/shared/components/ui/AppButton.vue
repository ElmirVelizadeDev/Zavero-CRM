<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
}>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
})

defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    class="inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zavero-primary disabled:pointer-events-none disabled:bg-zavero-disabled-background disabled:text-zavero-disabled-foreground"
    :class="[
      {
        'bg-zavero-primary text-white hover:bg-zavero-primary-hover': variant === 'primary',
        'bg-zavero-background text-zavero-text hover:bg-zavero-accent/40': variant === 'secondary',
        'border border-zavero-border bg-zavero-surface text-zavero-text hover:bg-zavero-background': variant === 'outline',
        'text-zavero-text hover:bg-zavero-background': variant === 'ghost',
        'bg-zavero-danger text-white hover:bg-zavero-danger/90': variant === 'danger',
        'text-zavero-primary underline-offset-4 hover:underline': variant === 'link',
        'min-h-8 px-3 text-xs': size === 'sm',
        'min-h-10 px-4 text-sm': size === 'md',
        'min-h-12 px-5 text-base': size === 'lg',
        'size-10': size === 'icon',
      },
    ]"
    @click="$emit('click', $event)"
  >
    <span v-if="loading" aria-hidden="true" class="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
    <slot name="leading" />
    <slot />
    <slot name="trailing" />
  </button>
</template>
