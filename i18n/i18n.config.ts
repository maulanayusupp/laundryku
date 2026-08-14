/**
 * Konfigurasi vue-i18n.
 *
 * Bahasa Indonesia adalah default dan sekaligus fallback: bila sebuah kunci
 * belum diterjemahkan ke English, teks Indonesia yang ditampilkan (bukan kunci
 * mentah). Peringatan fallback dimatikan agar log tidak berisik saat build.
 */
export default defineI18nConfig(() => ({
  legacy: false,
  fallbackLocale: 'id',
  fallbackWarn: false,
  missingWarn: false,
  globalInjection: true,
}))
