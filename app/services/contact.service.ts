import type { ApiResult, ContactMessage } from '#shared/types'
import { request } from './http'

export interface ContactReceipt {
  reference: string
  receivedAt: string
}

export const contactService = {
  async send(payload: ContactMessage): Promise<ContactReceipt> {
    const response = await request(() =>
      $fetch<ApiResult<ContactReceipt>>('/api/contact', {
        method: 'POST',
        body: payload,
      }),
    )

    return response.data
  },
}
