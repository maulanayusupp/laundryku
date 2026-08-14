import { fileURLToPath } from 'node:url'

const scssAbstracts = fileURLToPath(
  new URL('./app/assets/scss/abstracts/index.scss', import.meta.url),
)

const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'https://laundryku-ten.vercel.app'

export default defineNuxtConfig({
  compatibilityDate: '2025-08-14',

  future: {
    compatibilityVersion: 4,
  },

  devtools: { enabled: true },

  modules: [
    '@nuxt/eslint',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
  ],

  // ---------------------------------------------------------------------------
  // Auto-import komponen tanpa awalan nama folder: `components/home/HeroSection.vue`
  // dipakai sebagai <HeroSection>, bukan <HomeHeroSection>. Folder tetap dipakai
  // untuk pengelompokan, tetapi nama komponen di template jadi ringkas dan stabil
  // meski file dipindah antar-folder. Konsekuensinya: nama file harus unik.
  // ---------------------------------------------------------------------------
  components: [
    { path: '~/components', pathPrefix: false },
  ],

  // ---------------------------------------------------------------------------
  // Global styles. Semua styling hidup di file SCSS terpusat (tanpa inline CSS).
  // ---------------------------------------------------------------------------
  css: ['~/assets/scss/main.scss'],

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // Variabel, mixin, dan function tersedia otomatis di seluruh <style lang="scss">.
          additionalData: `@use "${scssAbstracts}" as *;\n`,
        },
      },
    },
    build: {
      // Minifikasi CSS memakai esbuild, bukan cssnano (lihat catatan `postcss` di bawah).
      cssMinify: 'esbuild',
    },
  },

  // ---------------------------------------------------------------------------
  // cssnano dimatikan karena `postcss-merge-longhand` memanggil
  // `Set.prototype.isSubsetOf` yang baru tersedia di Node 22, sementara proyek
  // ini menargetkan Node 20 LTS. Minifikasi CSS ditangani esbuild di atas.
  // ---------------------------------------------------------------------------
  postcss: {
    plugins: {
      cssnano: false,
    },
  },

  // ---------------------------------------------------------------------------
  // Konfigurasi runtime — nilai publik dibaca di client & server.
  // ---------------------------------------------------------------------------
  runtimeConfig: {
    public: {
      siteUrl,
      contactEmail: process.env.NUXT_PUBLIC_CONTACT_EMAIL || 'maulanayusupp@gmail.com',
      contactWhatsapp: process.env.NUXT_PUBLIC_CONTACT_WHATSAPP || '',
      instagramUrl: process.env.NUXT_PUBLIC_INSTAGRAM_URL || '',
    },
  },

  // ---------------------------------------------------------------------------
  // SEO dasar. Meta per halaman di-set lewat composable `useSeo()`.
  // ---------------------------------------------------------------------------
  site: {
    url: siteUrl,
    name: 'LaundryKu',
    defaultLocale: 'id',
  },

  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'alternate icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap',
        },
      ],
      meta: [
        { name: 'theme-color', content: '#0B1120' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  // ---------------------------------------------------------------------------
  // Multilingual — Bahasa Indonesia sebagai default, English sebagai alternatif.
  // ---------------------------------------------------------------------------
  i18n: {
    vueI18n: './i18n.config.ts',
    defaultLocale: 'id',
    strategy: 'prefix_except_default',
    baseUrl: siteUrl,
    locales: [
      { code: 'id', language: 'id-ID', name: 'Bahasa Indonesia', file: 'id.json', dir: 'ltr' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json', dir: 'ltr' },
    ],
    // Deteksi bahasa browser dimatikan dengan sengaja.
    // Alasannya: redirect otomatis di halaman root dijalankan setelah hidrasi,
    // sehingga memicu hydration mismatch dan membuat hasil prerender tidak
    // deterministik. Bahasa default tetap Indonesia untuk semua pengunjung, dan
    // English diakses lewat pemilih bahasa (URL /en/... yang bisa di-crawl).
    detectBrowserLanguage: false,
    bundle: {
      optimizeTranslationDirective: false,
    },
  },

  sitemap: {
    autoI18n: true,
    exclude: ['/checkout/**'],
  },

  robots: {
    disallow: ['/checkout'],
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/en'],
      failOnError: false,
    },
  },

  typescript: {
    typeCheck: false,
    strict: true,
  },
})
