import { defineStore } from 'pinia'
import type { CartItem, DeliveryMethod } from '#shared/types'
import { findPackageBySlug } from '#shared/catalog'
import {
  buildCartItemKey,
  buildCartLines,
  calculateDeliveryFee,
  calculateItemsTotal,
} from '#shared/utils/pricing'

const STORAGE_KEY = 'laundryku.cart.v1'

/**
 * Store keranjang belanja.
 *
 * Disimpan di localStorage agar keranjang bertahan saat halaman di-refresh.
 * Hidrasi sengaja dilakukan setelah mount (`hydrate()` di `app.vue`) supaya
 * render server dan client identik dan tidak memicu hydration mismatch.
 */
export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const deliveryMethod = ref<DeliveryMethod>('pickup')
  const isHydrated = ref(false)
  /** Drawer keranjang di header. */
  const isDrawerOpen = ref(false)

  const lines = computed(() => buildCartLines(items.value))
  const itemsTotal = computed(() => calculateItemsTotal(lines.value))
  const deliveryFee = computed(() => calculateDeliveryFee(itemsTotal.value, deliveryMethod.value))
  const total = computed(() => itemsTotal.value + deliveryFee.value)
  const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const lineCount = computed(() => items.value.length)
  const isEmpty = computed(() => items.value.length === 0)

  function findIndexByKey(key: string): number {
    return items.value.findIndex(item => item.key === key)
  }

  /**
   * Tambah paket ke keranjang. Baris dengan kombinasi paket + aroma + add-on
   * yang sama akan digabung kuantitasnya, bukan diduplikasi.
   */
  function addItem(input: {
    packageSlug: string
    quantity?: number
    fragranceId?: string
    addOnIds?: string[]
  }): boolean {
    const laundryPackage = findPackageBySlug(input.packageSlug)
    if (!laundryPackage) return false

    const fragranceId = input.fragranceId ?? laundryPackage.defaultFragranceId
    const addOnIds = [...(input.addOnIds ?? [])].sort()
    const quantity = Math.max(input.quantity ?? laundryPackage.minOrder, laundryPackage.minOrder)
    const key = buildCartItemKey(laundryPackage.slug, fragranceId, addOnIds)

    const existingIndex = findIndexByKey(key)
    if (existingIndex >= 0) {
      items.value[existingIndex]!.quantity += quantity
    }
    else {
      items.value.push({ key, packageSlug: laundryPackage.slug, quantity, fragranceId, addOnIds })
    }

    return true
  }

  function setQuantity(key: string, quantity: number): void {
    const index = findIndexByKey(key)
    if (index < 0) return

    const item = items.value[index]!
    const laundryPackage = findPackageBySlug(item.packageSlug)
    const minimum = laundryPackage?.minOrder ?? 1

    if (quantity < minimum) {
      removeItem(key)
      return
    }

    item.quantity = quantity
  }

  function increment(key: string, step = 1): void {
    const item = items.value[findIndexByKey(key)]
    if (item) setQuantity(key, item.quantity + step)
  }

  function decrement(key: string, step = 1): void {
    const item = items.value[findIndexByKey(key)]
    if (item) setQuantity(key, item.quantity - step)
  }

  function removeItem(key: string): void {
    items.value = items.value.filter(item => item.key !== key)
  }

  function clear(): void {
    items.value = []
  }

  function setDeliveryMethod(method: DeliveryMethod): void {
    deliveryMethod.value = method
  }

  function openDrawer(): void {
    isDrawerOpen.value = true
  }

  function closeDrawer(): void {
    isDrawerOpen.value = false
  }

  /** Baca keranjang tersimpan. Data rusak diabaikan, bukan melempar error. */
  function hydrate(): void {
    if (isHydrated.value || import.meta.server) return

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { items?: CartItem[]; deliveryMethod?: DeliveryMethod }
        if (Array.isArray(parsed.items)) {
          // Buang item yang paketnya sudah tidak ada di katalog.
          items.value = parsed.items.filter(item => Boolean(findPackageBySlug(item.packageSlug)))
        }
        if (parsed.deliveryMethod === 'pickup' || parsed.deliveryMethod === 'dropoff') {
          deliveryMethod.value = parsed.deliveryMethod
        }
      }
    }
    catch {
      window.localStorage.removeItem(STORAGE_KEY)
    }

    isHydrated.value = true

    watch(
      [items, deliveryMethod],
      () => {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ items: items.value, deliveryMethod: deliveryMethod.value }),
        )
      },
      { deep: true },
    )
  }

  return {
    items,
    deliveryMethod,
    isDrawerOpen,
    isHydrated,
    lines,
    itemsTotal,
    deliveryFee,
    total,
    count,
    lineCount,
    isEmpty,
    addItem,
    setQuantity,
    increment,
    decrement,
    removeItem,
    clear,
    setDeliveryMethod,
    openDrawer,
    closeDrawer,
    hydrate,
  }
})
