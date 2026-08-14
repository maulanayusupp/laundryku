import type { AddOnOption, FragranceOption, LaundryPackage, PackageCategory } from '../types/catalog'
import { PACKAGES } from './packages'
import { FRAGRANCES } from './fragrances'
import { ADD_ONS } from './add-ons'

export { PACKAGES, FRAGRANCES, ADD_ONS }

/** Urutan tampil filter kategori di halaman katalog. */
export const PACKAGE_CATEGORIES: PackageCategory[] = ['everyday', 'premium', 'home', 'special']

const packageBySlug = new Map(PACKAGES.map(item => [item.slug, item]))
const fragranceById = new Map(FRAGRANCES.map(item => [item.id, item]))
const addOnById = new Map(ADD_ONS.map(item => [item.id, item]))

export function findPackageBySlug(slug: string): LaundryPackage | undefined {
  return packageBySlug.get(slug)
}

export function findFragranceById(id: string): FragranceOption | undefined {
  return fragranceById.get(id)
}

export function findAddOnById(id: string): AddOnOption | undefined {
  return addOnById.get(id)
}

/** Add-on yang valid saja, dengan urutan mengikuti katalog. */
export function resolveAddOns(ids: readonly string[]): AddOnOption[] {
  const wanted = new Set(ids)
  return ADD_ONS.filter(addOn => wanted.has(addOn.id))
}

/** Paket lain dalam kategori yang sama — dipakai di blok "kamu mungkin suka". */
export function findRelatedPackages(slug: string, limit = 3): LaundryPackage[] {
  const current = findPackageBySlug(slug)
  if (!current) return []

  const sameCategory = PACKAGES.filter(item => item.category === current.category && item.slug !== slug)
  const others = PACKAGES.filter(item => item.category !== current.category && item.slug !== slug)

  return [...sameCategory, ...others].slice(0, limit)
}

export function getFeaturedPackages(limit = 6): LaundryPackage[] {
  return PACKAGES.filter(item => item.featured).slice(0, limit)
}
