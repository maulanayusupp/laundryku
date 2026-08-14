import type { FetchError } from 'ofetch'
import type { ValidationErrors } from '#shared/types'

/**
 * Lapisan HTTP bersama untuk seluruh service.
 * Tujuannya: satu tempat untuk menormalkan error, sehingga komponen cukup
 * menangani bentuk `ServiceError` alih-alih membedah respons mentah.
 */

export interface ServiceError {
  /** Kunci i18n pesan error yang aman ditampilkan ke pengguna. */
  messageKey: string
  /** Error per field bila server menolak karena validasi. */
  fieldErrors: ValidationErrors
  statusCode: number
}

interface ApiErrorBody {
  message?: string
  data?: {
    messageKey?: string
    fieldErrors?: ValidationErrors
  }
}

function isFetchError(error: unknown): error is FetchError<ApiErrorBody> {
  return typeof error === 'object' && error !== null && 'response' in error
}

export function normalizeError(error: unknown): ServiceError {
  if (isFetchError(error)) {
    const payload = error.data as ApiErrorBody | undefined
    return {
      messageKey: payload?.data?.messageKey ?? 'errors.requestFailed',
      fieldErrors: payload?.data?.fieldErrors ?? {},
      statusCode: error.statusCode ?? 500,
    }
  }

  return {
    messageKey: 'errors.unexpected',
    fieldErrors: {},
    statusCode: 500,
  }
}

/** Bungkus pemanggilan `$fetch` agar error selalu berbentuk `ServiceError`. */
export async function request<T>(handler: () => Promise<T>): Promise<T> {
  try {
    return await handler()
  }
  catch (error) {
    throw normalizeError(error)
  }
}
