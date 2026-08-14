/**
 * Tipe domain katalog LaundryKu.
 * Semua teks yang tampil ke pengguna disimpan sebagai kunci i18n (bukan literal),
 * sehingga penambahan bahasa baru tidak menyentuh data katalog.
 */

/** Satuan penagihan sebuah paket. */
export type PriceUnit = 'kg' | 'pcs' | 'pair' | 'sqm'

/** Kelompok besar paket, dipakai untuk filter di halaman katalog. */
export type PackageCategory = 'everyday' | 'premium' | 'home' | 'special'

/** Label promosi opsional pada kartu paket. */
export type PackageBadge = 'bestseller' | 'express' | 'new' | 'eco'

export interface FragranceOption {
  /** Identitas stabil; dipakai di URL, cart, dan payload pesanan. */
  id: string
  /** Kunci i18n untuk nama aroma. */
  nameKey: string
  /** Kunci i18n untuk deskripsi singkat aroma. */
  noteKey: string
}

export interface AddOnOption {
  id: string
  nameKey: string
  descriptionKey: string
  /** Harga tambahan dalam Rupiah. */
  price: number
  /** Satuan penagihan add-on; `order` berarti sekali per pesanan. */
  unit: PriceUnit | 'order'
}

export interface LaundryPackage {
  id: string
  /** Slug URL-safe, juga menjadi nama file ilustrasi. */
  slug: string
  category: PackageCategory
  badge?: PackageBadge
  /** Harga dasar dalam Rupiah per satuan. */
  price: number
  unit: PriceUnit
  /** Minimum pemesanan dalam satuan `unit`. */
  minOrder: number
  /** Estimasi pengerjaan dalam jam. */
  turnaroundHours: number
  /** Id aroma bawaan paket ini (rujuk ke FragranceOption.id). */
  defaultFragranceId: string
  /** Path ilustrasi di folder `public/`. */
  image: string
  /** Jumlah poin `care` yang tersedia di file locale untuk paket ini. */
  careCount: number
  /** Ditonjolkan di beranda. */
  featured: boolean
}

/** Item di dalam keranjang belanja. */
export interface CartItem {
  /** Kunci unik baris keranjang: kombinasi slug + aroma + add-on. */
  key: string
  packageSlug: string
  quantity: number
  fragranceId: string
  addOnIds: string[]
}

/** Baris keranjang yang sudah digabung dengan data katalog & harga terhitung. */
export interface CartLine extends CartItem {
  laundryPackage: LaundryPackage
  fragrance: FragranceOption | undefined
  addOns: AddOnOption[]
  /** Harga satuan termasuk add-on per satuan. */
  unitPrice: number
  /** Total baris = unitPrice * quantity + add-on per pesanan. */
  subtotal: number
}
