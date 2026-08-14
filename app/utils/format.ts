/**
 * Helper pemformatan tampilan.
 * Auto-import Nuxt aktif untuk folder ini — tidak perlu import manual.
 */

/** Peta locale aplikasi ke BCP 47 tag untuk API Intl. */
const INTL_LOCALES: Record<string, string> = {
  id: 'id-ID',
  en: 'en-US',
}

export function toIntlLocale(locale: string): string {
  return INTL_LOCALES[locale] ?? INTL_LOCALES.id!
}

/**
 * Format Rupiah tanpa desimal, mis. "Rp12.000".
 *
 * Sengaja SELALU memakai locale id-ID, termasuk saat UI berbahasa Inggris:
 * mata uangnya memang Rupiah, dan `en-US` akan menampilkan "IDR 12,000" yang
 * asing bagi pembaca di Indonesia. Parameter `locale` dipertahankan agar
 * pemanggil tetap seragam dengan helper format lainnya.
 */
export function formatCurrency(value: number, _locale = 'id'): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

/** Format angka biasa dengan pemisah ribuan sesuai locale. */
export function formatNumber(value: number, locale = 'id'): string {
  return new Intl.NumberFormat(toIntlLocale(locale)).format(value)
}

/**
 * Ubah jam pengerjaan menjadi satuan yang enak dibaca.
 * Mengembalikan kunci i18n + nilainya supaya penerjemahan tetap di locale file.
 */
export function describeTurnaround(hours: number): { key: 'hour' | 'day'; value: number } {
  if (hours < 24) return { key: 'hour', value: hours }
  return { key: 'day', value: Math.round(hours / 24) }
}

/** Format tanggal panjang, mis. "14 Agustus 2026". */
export function formatDate(value: string | Date, locale = 'id'): string {
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

/** Format tanggal pendek untuk pilihan jadwal, mis. "Sab, 16 Agu". */
export function formatDateShort(value: string | Date, locale = 'id'): string {
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date)
}

/** Tanggal ISO (YYYY-MM-DD) pada zona waktu lokal, bukan UTC. */
export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Potong teks panjang dengan elipsis, aman untuk teks pendek. */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength - 1).trimEnd()}…`
}

/** Ubah nomor telepon menjadi format tel: (hanya digit dan tanda plus). */
export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

/** Ubah nomor WhatsApp lokal (08xx) menjadi format internasional 62xx. */
export function toWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  return digits
}
