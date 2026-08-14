import { randomBytes } from 'node:crypto'

/**
 * Kode referensi yang mudah dibacakan lewat telepon.
 * Huruf yang mudah tertukar (I, O, 0, 1) sengaja dibuang.
 */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function createReference(prefix: string, length = 6): string {
  const bytes = randomBytes(length)
  let code = ''

  for (let index = 0; index < length; index += 1) {
    code += ALPHABET[bytes[index]! % ALPHABET.length]
  }

  return `${prefix}-${code}`
}
