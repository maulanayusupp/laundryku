import type { OrderConfirmation } from '#shared/types'

/**
 * Menyimpan konfirmasi pesanan terakhir agar bisa dibaca halaman
 * `/checkout/success` setelah navigasi.
 *
 * Sengaja memakai `useState` (memori sesi), bukan localStorage: kode pesanan
 * hanya relevan untuk satu alur checkout dan tidak perlu bertahan lama.
 */
export function useOrderConfirmation() {
  return useState<OrderConfirmation | null>('order-confirmation', () => null)
}
