import type { ApiResult, CartItem, OrderConfirmation, OrderDraft } from '#shared/types'
import { calculateOrderSummary } from '#shared/utils/pricing'
import { findPackageBySlug } from '#shared/catalog'
import {
  hasValidationErrors,
  sanitizeCustomer,
  validateOrderDraft,
} from '../utils/validation'
import { createReference } from '../utils/reference'

/**
 * POST /api/orders — menerima pesanan dari halaman checkout.
 *
 * Dua hal penting:
 * 1. Total dihitung ULANG di sini dari katalog. Angka apa pun yang dikirim
 *    client diabaikan, sehingga harga tidak bisa dimanipulasi dari browser.
 * 2. Endpoint ini BELUM menyimpan pesanan ke database maupun mengirim email.
 *    Yang dikembalikan adalah kode referensi untuk ditindaklanjuti manual oleh
 *    tim. Integrasi penyimpanan & notifikasi tercatat di TODO.md.
 */
export default defineEventHandler(async (event): Promise<ApiResult<OrderConfirmation>> => {
  const body = await readBody<Partial<OrderDraft>>(event)

  const items: CartItem[] = Array.isArray(body?.items)
    ? body.items
        .filter(item => Boolean(findPackageBySlug(item?.packageSlug ?? '')))
        .map(item => ({
          key: String(item.key ?? ''),
          packageSlug: String(item.packageSlug),
          quantity: Number(item.quantity) > 0 ? Math.floor(Number(item.quantity)) : 1,
          fragranceId: String(item.fragranceId ?? ''),
          addOnIds: Array.isArray(item.addOnIds) ? item.addOnIds.map(String) : [],
        }))
    : []

  const draft: OrderDraft = {
    customer: sanitizeCustomer(body?.customer),
    deliveryMethod: body?.deliveryMethod === 'dropoff' ? 'dropoff' : 'pickup',
    paymentMethod: body?.paymentMethod === 'transfer' ? 'transfer' : 'cod',
    scheduledDate: String(body?.scheduledDate ?? ''),
    scheduledSlot: String(body?.scheduledSlot ?? ''),
    items,
    consent: body?.consent === true,
    locale: body?.locale === 'en' ? 'en' : 'id',
  }

  const fieldErrors = validateOrderDraft(draft)

  if (hasValidationErrors(fieldErrors)) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Validation failed',
      data: { messageKey: 'validation.formHasErrors', fieldErrors },
    })
  }

  const summary = calculateOrderSummary(draft.items, draft.deliveryMethod)

  return {
    success: true,
    data: {
      reference: createReference('LDK'),
      status: 'received',
      createdAt: new Date().toISOString(),
      summary,
      itemCount: draft.items.reduce((total, item) => total + item.quantity, 0),
    },
  }
})
