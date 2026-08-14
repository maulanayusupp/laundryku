import type { AddOnOption, FragranceOption, LaundryPackage, PriceUnit } from '#shared/types'

/**
 * Jembatan antara data katalog (bebas bahasa) dan teks terjemahan.
 *
 * Semua komponen katalog memakai composable ini, sehingga menambah bahasa baru
 * cukup dengan menambah file locale — tanpa menyentuh komponen.
 */
export function useCatalogContent() {
  const { t, locale } = useI18n()

  const packageText = (item: LaundryPackage) => ({
    name: t(`catalog.packages.${item.slug}.name`),
    tagline: t(`catalog.packages.${item.slug}.tagline`),
    description: t(`catalog.packages.${item.slug}.description`),
    ideal: t(`catalog.packages.${item.slug}.ideal`),
  })

  /** Poin perawatan; jumlahnya dideklarasikan di `careCount` tiap paket. */
  const packageCare = (item: LaundryPackage): string[] =>
    Array.from({ length: item.careCount }, (_, index) =>
      t(`catalog.packages.${item.slug}.care.${index}`))

  const unitLabel = (unit: PriceUnit) => t(`catalog.units.${unit}`)

  const unitShort = (unit: PriceUnit) => t(`catalog.unitsShort.${unit}`)

  const categoryLabel = (item: LaundryPackage) => t(`catalog.categories.${item.category}.name`)

  const badgeLabel = (item: LaundryPackage) =>
    (item.badge ? t(`catalog.badges.${item.badge}`) : '')

  /** "Selesai dalam 6 jam" / "Ready in 2 days" — mengikuti satuan terdekat. */
  const turnaroundLabel = (hours: number) => {
    const { key, value } = describeTurnaround(hours)
    return t(`catalog.turnaround.${key}`, { count: value })
  }

  const price = (value: number) => formatCurrency(value, locale.value)

  /** "Rp12.000 / kg" */
  const priceWithUnit = (value: number, unit: PriceUnit) =>
    `${formatCurrency(value, locale.value)} / ${unitShort(unit)}`

  const fragranceText = (fragrance: FragranceOption) => ({
    name: t(fragrance.nameKey),
    note: t(fragrance.noteKey),
  })

  const addOnText = (addOn: AddOnOption) => ({
    name: t(addOn.nameKey),
    description: t(addOn.descriptionKey),
    price: addOn.unit === 'order'
      ? formatCurrency(addOn.price, locale.value)
      : `${formatCurrency(addOn.price, locale.value)} / ${unitShort(addOn.unit)}`,
  })

  /**
   * Indeks pencarian per slug (nama + tagline + kategori) dalam bahasa aktif,
   * supaya kolom pencarian katalog ikut multibahasa.
   */
  const searchIndex = (items: readonly LaundryPackage[]): Record<string, string> =>
    Object.fromEntries(items.map((item) => {
      const text = packageText(item)
      return [item.slug, `${text.name} ${text.tagline} ${categoryLabel(item)}`]
    }))

  return {
    packageText,
    packageCare,
    unitLabel,
    unitShort,
    categoryLabel,
    badgeLabel,
    turnaroundLabel,
    price,
    priceWithUnit,
    fragranceText,
    addOnText,
    searchIndex,
  }
}
