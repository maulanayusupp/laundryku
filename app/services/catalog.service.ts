import type { LaundryPackage, PackageCategory } from '#shared/types'
import {
  ADD_ONS,
  FRAGRANCES,
  PACKAGES,
  findPackageBySlug,
  findRelatedPackages,
  getFeaturedPackages,
} from '#shared/catalog'

/**
 * Service katalog.
 *
 * Saat ini data katalog dibundel bersama aplikasi (statis) sehingga halaman
 * bisa di-prerender tanpa backend. Ketika nanti pindah ke CMS/DB, cukup ubah
 * isi fungsi-fungsi di file ini menjadi pemanggilan HTTP — komponen dan store
 * tidak perlu diubah karena hanya berbicara lewat service ini.
 */

export type PackageSortKey = 'recommended' | 'price-asc' | 'price-desc' | 'fastest'

export interface PackageQuery {
  category?: PackageCategory | 'all'
  sort?: PackageSortKey
  /** Pencarian bebas berdasarkan teks yang sudah diterjemahkan (dikirim pemanggil). */
  keyword?: string
  /** Peta slug → teks tercari (nama + tagline) untuk mendukung pencarian multibahasa. */
  searchIndex?: Record<string, string>
}

function sortPackages(items: LaundryPackage[], sort: PackageSortKey): LaundryPackage[] {
  const sorted = [...items]

  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'fastest':
      return sorted.sort((a, b) => a.turnaroundHours - b.turnaroundHours)
    case 'recommended':
    default:
      // Paket unggulan naik ke atas, sisanya mengikuti urutan katalog.
      return sorted.sort((a, b) => Number(b.featured) - Number(a.featured))
  }
}

export const catalogService = {
  listPackages(query: PackageQuery = {}): LaundryPackage[] {
    const { category = 'all', sort = 'recommended', keyword = '', searchIndex } = query

    let items = category === 'all'
      ? [...PACKAGES]
      : PACKAGES.filter(item => item.category === category)

    const term = keyword.trim().toLowerCase()
    if (term) {
      items = items.filter((item) => {
        const haystack = searchIndex?.[item.slug] ?? item.slug
        return haystack.toLowerCase().includes(term)
      })
    }

    return sortPackages(items, sort)
  },

  getPackage(slug: string): LaundryPackage | undefined {
    return findPackageBySlug(slug)
  },

  getRelated(slug: string, limit = 3): LaundryPackage[] {
    return findRelatedPackages(slug, limit)
  },

  getFeatured(limit = 6): LaundryPackage[] {
    return getFeaturedPackages(limit)
  },

  listFragrances() {
    return FRAGRANCES
  },

  listAddOns() {
    return ADD_ONS
  },

  /** Rentang harga katalog — dipakai untuk teks "mulai dari" di beranda. */
  getPriceRange(): { min: number; max: number } {
    const prices = PACKAGES.map(item => item.price)
    return { min: Math.min(...prices), max: Math.max(...prices) }
  },
}
