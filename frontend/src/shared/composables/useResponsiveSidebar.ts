import { nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { useRoute } from 'vue-router'

const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useResponsiveSidebar(sidebarId: string): {
  collapsed: Ref<boolean>
  mobileOpen: Ref<boolean>
  mobileViewport: Ref<boolean>
  toggleNavigation: (trigger?: Event) => void
  closeMobileNavigation: () => void
} {
  const route = useRoute()
  const collapsed = ref(false)
  const mobileOpen = ref(false)
  const mobileViewport = ref(false)
  let mediaQuery: MediaQueryList | undefined
  let triggerElement: HTMLElement | null = null
  let previousBodyOverflow = ''

  function closeMobileNavigation(restoreFocus = true) {
    if (!mobileOpen.value) return
    mobileOpen.value = false
    document.body.style.overflow = previousBodyOverflow
    if (restoreFocus) void nextTick(() => triggerElement?.focus())
  }

  function toggleNavigation(event?: Event) {
    if (!mobileViewport.value) {
      collapsed.value = !collapsed.value
      return
    }

    if (mobileOpen.value) {
      closeMobileNavigation()
      return
    }

    triggerElement = event?.currentTarget instanceof HTMLElement ? event.currentTarget : document.activeElement instanceof HTMLElement ? document.activeElement : null
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    mobileOpen.value = true
    void nextTick(() => {
      document.getElementById(sidebarId)?.querySelector<HTMLElement>(focusableSelector)?.focus()
    })
  }

  function updateViewport(event?: MediaQueryListEvent) {
    mobileViewport.value = !(event?.matches ?? mediaQuery?.matches ?? false)
    if (!mobileViewport.value) closeMobileNavigation(false)
  }

  function handleKeydown(event: KeyboardEvent) {
    if (!mobileOpen.value) return
    if (event.key === 'Escape') {
      event.preventDefault()
      closeMobileNavigation()
      return
    }
    if (event.key !== 'Tab') return

    const sidebar = document.getElementById(sidebarId)
    const focusable = sidebar ? [...sidebar.querySelectorAll<HTMLElement>(focusableSelector)] : []
    if (focusable.length === 0) {
      event.preventDefault()
      sidebar?.focus()
      return
    }
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  watch(() => route.fullPath, () => closeMobileNavigation(false))
  onMounted(() => {
    mediaQuery = window.matchMedia('(min-width: 768px)')
    updateViewport()
    mediaQuery.addEventListener('change', updateViewport)
    document.addEventListener('keydown', handleKeydown)
  })
  onBeforeUnmount(() => {
    mediaQuery?.removeEventListener('change', updateViewport)
    document.removeEventListener('keydown', handleKeydown)
    if (mobileOpen.value) document.body.style.overflow = previousBodyOverflow
  })

  return { collapsed, mobileOpen, mobileViewport, toggleNavigation, closeMobileNavigation }
}
