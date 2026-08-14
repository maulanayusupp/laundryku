import type { CartItem, CartLine } from '../types/catalog'
import type { DeliveryMethod, OrderSummary } from '../types/order'
import { findAddOnById, findFragranceById, findPackageBySlug, resolveAddOns } from '../catalog'
import { DELIVERY } from '../config/site'

/**
 * Sumber kebenaran tunggal untuk perhitungan harga.
 * Dipakai client (menampilkan ringkasan) DAN server (memvalidasi pesanan),
 * sehingga total tidak pernah diambil dari input pengguna.
 */

/** Harga per satuan setelah ditambah add-on yang ditagih per satuan. */
export function calculateUnitPrice(basePrice: number, addOnIds: readonly string[]): number {
  return addOnIds.reduce((total, id) => {
    const addOn = findAddOnById(id)
    if (!addOn || addOn.unit === 'order') return total
    return total + addOn.price
  }, basePrice)
}

/** Add-on yang ditagih sekali per pesanan (mis. kemasan hampers). */
export function calculatePerOrderAddOns(addOnIds: readonly string[]): number {
  return addOnIds.reduce((total, id) => {
    const addOn = findAddOnById(id)
    if (!addOn || addOn.unit !== 'order') return total
    return total + addOn.price
  }, 0)
}

/**
 * Gabungkan item keranjang mentah dengan data katalog.
 * Item yang slug paketnya tidak dikenal akan dibuang (katalog bisa berubah
 * sementara keranjang pelanggan masih tersimpan di localStorage).
 */
export function buildCartLines(items: readonly CartItem[]): CartLine[] {
  const lines: CartLine[] = []

  for (const item of items) {
    const laundryPackage = findPackageBySlug(item.packageSlug)
    if (!laundryPackage) continue

    const quantity = Math.max(item.quantity, laundryPackage.minOrder)
    const addOns = resolveAddOns(item.addOnIds)
    const addOnIds = addOns.map(addOn => addOn.id)
    const unitPrice = calculateUnitPrice(laundryPackage.price, addOnIds)

    lines.push({
      ...item,
      quantity,
      addOnIds,
      laundryPackage,
      fragrance: findFragranceById(item.fragranceId),
      addOns,
      unitPrice,
      subtotal: unitPrice * quantity + calculatePerOrderAddOns(addOnIds),
    })
  }

  return lines
}

export function calculateItemsTotal(lines: readonly CartLine[]): number {
  return lines.reduce((total, line) => total + line.subtotal, 0)
}

/**
 * Biaya antar-jemput. Gratis bila memilih antar sendiri ke gerai (`dropoff`)
 * atau bila subtotal sudah melewati ambang gratis ongkir.
 */
export function calculateDeliveryFee(itemsTotal: number, method: DeliveryMethod): number {
  if (method === 'dropoff') return 0
  if (itemsTotal >= DELIVERY.freeThreshold) return 0
  return DELIVERY.pickupFee
}

export function calculateOrderSummary(
  items: readonly CartItem[],
  deliveryMethod: DeliveryMethod = 'pickup',
): OrderSummary {
  const itemsTotal = calculateItemsTotal(buildCartLines(items))
  const deliveryFee = calculateDeliveryFee(itemsTotal, deliveryMethod)

  return {
    itemsTotal,
    deliveryFee,
    total: itemsTotal + deliveryFee,
  }
}

/** Kunci unik sebuah baris keranjang: paket + aroma + kombinasi add-on. */
export function buildCartItemKey(
  packageSlug: string,
  fragranceId: string,
  addOnIds: readonly string[],
): string {
  return [packageSlug, fragranceId, [...addOnIds].sort().join('+') || 'none'].join('__')
}
