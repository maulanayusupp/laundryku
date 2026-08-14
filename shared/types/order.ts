import type { CartItem } from './catalog'

/** Metode pembayaran yang tersedia saat ini. Pembayaran online belum aktif. */
export type PaymentMethod = 'cod' | 'transfer'

/** Cara pesanan diserahkan ke LaundryKu. */
export type DeliveryMethod = 'pickup' | 'dropoff'

export interface CustomerDetails {
  fullName: string
  phone: string
  email: string
  address: string
  city: string
  postalCode: string
  notes: string
}

export interface OrderDraft {
  customer: CustomerDetails
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  /** Tanggal penjemputan/pengantaran dalam format ISO (YYYY-MM-DD). */
  scheduledDate: string
  /** Id slot waktu, rujuk ke `PICKUP_SLOTS`. */
  scheduledSlot: string
  items: CartItem[]
  /** Persetujuan syarat & ketentuan — wajib true. */
  consent: boolean
  locale: string
}

export interface OrderSummary {
  itemsTotal: number
  deliveryFee: number
  total: number
}

export interface OrderConfirmation {
  /** Kode pesanan yang ditampilkan ke pelanggan, mis. LDK-8F3K2Q. */
  reference: string
  status: 'received'
  createdAt: string
  summary: OrderSummary
  itemCount: number
}

export interface ContactMessage {
  name: string
  email: string
  subject: string
  message: string
  consent: boolean
  locale: string
}

/** Bentuk respons standar untuk seluruh endpoint internal. */
export interface ApiResult<T> {
  success: boolean
  data: T
}

/** Peta error validasi: nama field -> kunci i18n pesan error. */
export type ValidationErrors<T extends string = string> = Partial<Record<T, string>>
