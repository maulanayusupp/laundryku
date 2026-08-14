// `eslint-flat-config-utils` memakai `Object.groupBy` yang baru tersedia di
// Node 21+. Proyek ini menargetkan Node 20 LTS, jadi kita sediakan polyfill
// kecil sebelum konfigurasi Nuxt dimuat. Hapus blok ini bila runtime minimum
// proyek sudah naik ke Node 22.
if (typeof Object.groupBy !== 'function') {
  Object.groupBy = (items, callback) => {
    const result = Object.create(null)
    let index = 0
    for (const item of items) {
      const key = callback(item, index++)
      ;(result[key] ??= []).push(item)
    }
    return result
  }
}

const { default: withNuxt } = await import('./.nuxt/eslint.config.mjs')

/**
 * Konfigurasi ESLint.
 * Basis aturan berasal dari @nuxt/eslint (Vue + TypeScript + stylistic),
 * dengan sedikit penyesuaian untuk proyek ini.
 */
export default withNuxt({
  rules: {
    // Halaman & layout memang bernama satu kata (index, cart, about, faq).
    'vue/multi-word-component-names': 'off',
    // Argumen/variabel yang sengaja tidak dipakai ditandai awalan garis bawah.
    '@typescript-eslint/no-unused-vars': ['error', {
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
    }],
  },
})
