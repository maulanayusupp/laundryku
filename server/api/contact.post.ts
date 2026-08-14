import type { ApiResult } from '#shared/types'
import {
  hasValidationErrors,
  sanitizeContactMessage,
  validateContactMessage,
} from '../utils/validation'
import { createReference } from '../utils/reference'

/**
 * POST /api/contact — menerima pesan dari halaman kontak.
 *
 * Seperti endpoint pesanan, pesan belum dikirim ke inbox mana pun; yang
 * dikembalikan adalah nomor tiket. Integrasi email tercatat di TODO.md agar
 * tidak ada klaim di UI bahwa pesan sudah pasti sampai ke kotak masuk.
 */
export default defineEventHandler(async (event): Promise<ApiResult<{ reference: string; receivedAt: string }>> => {
  const body = await readBody<unknown>(event)
  const payload = sanitizeContactMessage(body)
  const fieldErrors = validateContactMessage(payload)

  if (hasValidationErrors(fieldErrors)) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Validation failed',
      data: { messageKey: 'validation.formHasErrors', fieldErrors },
    })
  }

  return {
    success: true,
    data: {
      reference: createReference('MSG'),
      receivedAt: new Date().toISOString(),
    },
  }
})
