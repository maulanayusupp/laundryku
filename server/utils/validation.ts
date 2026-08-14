import type { ContactMessage, CustomerDetails, OrderDraft, ValidationErrors } from '#shared/types'
import { PICKUP_SLOTS } from '#shared/config/site'
import { findPackageBySlug } from '#shared/catalog'

/**
 * Validasi sisi server.
 *
 * Aturannya sengaja mengulang apa yang ada di `app/utils/validation.ts`:
 * validasi client hanya untuk kenyamanan, sedangkan validasi di sini yang
 * menentukan sebuah pesanan diterima atau ditolak.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_PATTERN = /^(?:\+?62|0)8[1-9][0-9]{6,11}$/
const POSTAL_PATTERN = /^[0-9]{5}$/
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const MAX_LENGTHS = {
  fullName: 120,
  phone: 20,
  email: 160,
  address: 400,
  city: 80,
  postalCode: 10,
  notes: 1000,
  subject: 160,
  message: 4000,
} as const

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/** Ambil field string dengan batas panjang, mencegah payload berlebihan. */
function sanitize(value: unknown, maxLength: number): string {
  return asString(value).slice(0, maxLength)
}

export function sanitizeCustomer(input: unknown): CustomerDetails {
  const raw = (input ?? {}) as Record<string, unknown>

  return {
    fullName: sanitize(raw.fullName, MAX_LENGTHS.fullName),
    phone: sanitize(raw.phone, MAX_LENGTHS.phone),
    email: sanitize(raw.email, MAX_LENGTHS.email),
    address: sanitize(raw.address, MAX_LENGTHS.address),
    city: sanitize(raw.city, MAX_LENGTHS.city),
    postalCode: sanitize(raw.postalCode, MAX_LENGTHS.postalCode),
    notes: sanitize(raw.notes, MAX_LENGTHS.notes),
  }
}

export function validateOrderDraft(draft: OrderDraft): ValidationErrors {
  const errors: ValidationErrors = {}
  const { customer } = draft

  if (customer.fullName.length < 3) errors.fullName = 'validation.fullName'
  if (!PHONE_PATTERN.test(customer.phone.replace(/[\s-]/g, ''))) errors.phone = 'validation.phone'
  if (!EMAIL_PATTERN.test(customer.email)) errors.email = 'validation.email'

  if (draft.deliveryMethod === 'pickup') {
    if (customer.address.length < 10) errors.address = 'validation.address'
    if (customer.city.length < 3) errors.city = 'validation.city'
    if (!POSTAL_PATTERN.test(customer.postalCode)) errors.postalCode = 'validation.postalCode'
  }

  if (!ISO_DATE_PATTERN.test(draft.scheduledDate)) {
    errors.scheduledDate = 'validation.date'
  }

  if (!PICKUP_SLOTS.some(slot => slot.id === draft.scheduledSlot)) {
    errors.scheduledSlot = 'validation.slot'
  }

  if (!draft.consent) errors.consent = 'validation.consent'

  // Keranjang harus berisi minimal satu paket yang benar-benar ada di katalog.
  const hasValidItem = Array.isArray(draft.items)
    && draft.items.some(item => Boolean(findPackageBySlug(item?.packageSlug ?? '')))

  if (!hasValidItem) errors.items = 'validation.cartEmpty'

  return errors
}

export function sanitizeContactMessage(input: unknown): ContactMessage {
  const raw = (input ?? {}) as Record<string, unknown>

  return {
    name: sanitize(raw.name, MAX_LENGTHS.fullName),
    email: sanitize(raw.email, MAX_LENGTHS.email),
    subject: sanitize(raw.subject, MAX_LENGTHS.subject),
    message: sanitize(raw.message, MAX_LENGTHS.message),
    consent: raw.consent === true,
    locale: asString(raw.locale) === 'en' ? 'en' : 'id',
  }
}

export function validateContactMessage(payload: ContactMessage): ValidationErrors {
  const errors: ValidationErrors = {}

  if (payload.name.length < 3) errors.name = 'validation.fullName'
  if (!EMAIL_PATTERN.test(payload.email)) errors.email = 'validation.email'
  if (payload.subject.length < 3) errors.subject = 'validation.subject'
  if (payload.message.length < 20) errors.message = 'validation.message'
  if (!payload.consent) errors.consent = 'validation.consent'

  return errors
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0
}
