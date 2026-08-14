import { defineStore } from 'pinia'

export type ToastTone = 'success' | 'info' | 'error'

export interface Toast {
  id: number
  /** Kunci i18n pesan; komponen yang menerjemahkan. */
  messageKey: string
  /** Parameter interpolasi untuk pesan. */
  params?: Record<string, string | number>
  tone: ToastTone
}

const TOAST_DURATION = 3800

/** Notifikasi ringan & state UI global (menu mobile). */
export const useUiStore = defineStore('ui', () => {
  const toasts = ref<Toast[]>([])
  const isMobileNavOpen = ref(false)
  let nextId = 0

  function notify(messageKey: string, tone: ToastTone = 'success', params?: Record<string, string | number>): void {
    const id = nextId++
    toasts.value.push({ id, messageKey, tone, params })

    if (import.meta.client) {
      window.setTimeout(() => dismiss(id), TOAST_DURATION)
    }
  }

  function dismiss(id: number): void {
    toasts.value = toasts.value.filter(toast => toast.id !== id)
  }

  function openMobileNav(): void {
    isMobileNavOpen.value = true
  }

  function closeMobileNav(): void {
    isMobileNavOpen.value = false
  }

  function toggleMobileNav(): void {
    isMobileNavOpen.value = !isMobileNavOpen.value
  }

  return {
    toasts,
    isMobileNavOpen,
    notify,
    dismiss,
    openMobileNav,
    closeMobileNav,
    toggleMobileNav,
  }
})
