import type { FragranceOption } from '../types/catalog'

/**
 * Pilihan aroma pewangi. `fragrance-free` disediakan untuk kulit sensitif
 * dan menjadi bawaan paket bayi.
 * Teks nama & catatan aroma ada di `catalog.fragrances.<id>` pada file locale.
 */
export const FRAGRANCES: FragranceOption[] = [
  { id: 'cotton-fresh', nameKey: 'catalog.fragrances.cotton-fresh.name', noteKey: 'catalog.fragrances.cotton-fresh.note' },
  { id: 'vanilla-musk', nameKey: 'catalog.fragrances.vanilla-musk.name', noteKey: 'catalog.fragrances.vanilla-musk.note' },
  { id: 'citrus-verbena', nameKey: 'catalog.fragrances.citrus-verbena.name', noteKey: 'catalog.fragrances.citrus-verbena.note' },
  { id: 'jasmine-night', nameKey: 'catalog.fragrances.jasmine-night.name', noteKey: 'catalog.fragrances.jasmine-night.note' },
  { id: 'matcha-mint', nameKey: 'catalog.fragrances.matcha-mint.name', noteKey: 'catalog.fragrances.matcha-mint.note' },
  { id: 'oud-amber', nameKey: 'catalog.fragrances.oud-amber.name', noteKey: 'catalog.fragrances.oud-amber.note' },
  { id: 'fragrance-free', nameKey: 'catalog.fragrances.fragrance-free.name', noteKey: 'catalog.fragrances.fragrance-free.note' },
]
