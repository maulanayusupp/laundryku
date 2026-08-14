import type { ContactMessage, CustomerDetails, ValidationErrors } from '#shared/types'

/**
 * Validasi form sisi client.
 * Aturan yang sama diterapkan ulang di server (`server/utils/validation.ts`)
 * karena validasi client saja tidak pernah cukup.
 *
 * Nilai yang dikembalikan adalah KUNCI i18n, bukan kalimat jadi, agar pesan
 * error otomatis mengikuti bahasa aktif.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** Nomor Indonesia: 08xxxxxxxxx, +628xxxxxxxxx, atau 628xxxxxxxxx. */
const PHONE_PATTERN = /^(?:\+?62|0)8[1-9][0-9]{6,11}$/
const POSTAL_PATTERN = /^[0-9]{5}$/

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}

export function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(value.replace(/[\s-]/g, ''))
}

export function isValidPostalCode(value: string): boolean {
  return POSTAL_PATTERN.test(value.trim())
}

export type CustomerField = keyof CustomerDetails

export function validateCustomer(
  customer: CustomerDetails,
  options: { requireAddress: boolean },
): ValidationErrors<CustomerField> {
  const errors: ValidationErrors<CustomerField> = {}

  if (customer.fullName.trim().length < 3) {
    errors.fullName = 'validation.fullName'
  }
  if (!isValidPhone(customer.phone)) {
    errors.phone = 'validation.phone'
  }
  if (!isValidEmail(customer.email)) {
    errors.email = 'validation.email'
  }

  if (options.requireAddress) {
    if (customer.address.trim().length < 10) {
      errors.address = 'validation.address'
    }
    if (customer.city.trim().length < 3) {
      errors.city = 'validation.city'
    }
    if (!isValidPostalCode(customer.postalCode)) {
      errors.postalCode = 'validation.postalCode'
    }
  }

  return errors
}

export type ContactField = keyof ContactMessage

export function validateContactMessage(payload: ContactMessage): ValidationErrors<ContactField> {
  const errors: ValidationErrors<ContactField> = {}

  if (payload.name.trim().length < 3) {
    errors.name = 'validation.fullName'
  }
  if (!isValidEmail(payload.email)) {
    errors.email = 'validation.email'
  }
  if (payload.subject.trim().length < 3) {
    errors.subject = 'validation.subject'
  }
  if (payload.message.trim().length < 20) {
    errors.message = 'validation.message'
  }
  if (!payload.consent) {
    errors.consent = 'validation.consent'
  }

  return errors
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean)
}
