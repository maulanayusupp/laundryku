import type { AddOnOption } from '../types/catalog'

/**
 * Layanan tambahan opsional.
 * - unit `order` → ditagih sekali per pesanan.
 * - unit lain → ditagih mengikuti satuan paket (per kg/pcs/pair/sqm).
 */
export const ADD_ONS: AddOnOption[] = [
  {
    id: 'express-upgrade',
    nameKey: 'catalog.addOns.express-upgrade.name',
    descriptionKey: 'catalog.addOns.express-upgrade.description',
    price: 8000,
    unit: 'kg',
  },
  {
    id: 'extra-press',
    nameKey: 'catalog.addOns.extra-press.name',
    descriptionKey: 'catalog.addOns.extra-press.description',
    price: 5000,
    unit: 'kg',
  },
  {
    id: 'antibacterial',
    nameKey: 'catalog.addOns.antibacterial.name',
    descriptionKey: 'catalog.addOns.antibacterial.description',
    price: 6000,
    unit: 'kg',
  },
  {
    id: 'double-fragrance',
    nameKey: 'catalog.addOns.double-fragrance.name',
    descriptionKey: 'catalog.addOns.double-fragrance.description',
    price: 4000,
    unit: 'kg',
  },
  {
    id: 'gift-packaging',
    nameKey: 'catalog.addOns.gift-packaging.name',
    descriptionKey: 'catalog.addOns.gift-packaging.description',
    price: 15000,
    unit: 'order',
  },
]
