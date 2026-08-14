import type { ApiResult, OrderConfirmation, OrderDraft } from '#shared/types'
import { request } from './http'

/**
 * Service pemesanan.
 * Total harga sengaja TIDAK dikirim dari client — server menghitung ulang dari
 * katalog agar harga tidak bisa dimanipulasi dari browser.
 */
export const orderService = {
  async submit(draft: OrderDraft): Promise<OrderConfirmation> {
    const response = await request(() =>
      $fetch<ApiResult<OrderConfirmation>>('/api/orders', {
        method: 'POST',
        body: draft,
      }),
    )

    return response.data
  },
}
