/**
 * Composable SEO terpusat.
 *
 * Menyusun title, description, Open Graph, Twitter Card, canonical, dan
 * hreflang dalam satu pemanggilan supaya tidak ada halaman yang lupa meta.
 */
export interface SeoOptions {
  /** Judul halaman tanpa nama brand — brand ditambahkan otomatis. */
  title: string
  description: string
  /**
   * Path kartu Open Graph relatif terhadap origin, mis. `/images/og/xxx.jpg`.
   * Harus JPEG/PNG berukuran 1200×630 — jangan pernah mengisi SVG di sini.
   * Default: kartu brand.
   */
  image?: string
  /** Tipe konten Open Graph. */
  type?: 'website' | 'article' | 'product'
  /** Cegah halaman diindeks (mis. halaman sukses checkout). */
  noindex?: boolean
  /** Kata kunci tambahan; dipakai hemat, bukan untuk keyword stuffing. */
  keywords?: string[]
}

/**
 * Kartu Open Graph bawaan. Wajib JPEG/PNG absolut — crawler WhatsApp,
 * Instagram/Meta, dan X tidak merender SVG, sehingga preview akan kosong
 * bila og:image menunjuk ke berkas SVG.
 */
const DEFAULT_OG_IMAGE = '/images/og/cover.jpg'

export function useSeo(options: MaybeRefOrGetter<SeoOptions>) {
  const config = useRuntimeConfig()
  const route = useRoute()
  const { locale, locales, t } = useI18n()
  const localePath = useLocalePath()
  const siteUrl = (config.public.siteUrl as string).replace(/\/$/, '')

  const resolved = computed(() => toValue(options))
  const brand = 'LaundryKu'

  const canonical = computed(() => `${siteUrl}${route.path}`)
  const ogImage = computed(() => `${siteUrl}${resolved.value.image ?? DEFAULT_OG_IMAGE}`)
  const fullTitle = computed(() =>
    resolved.value.title === brand ? brand : `${resolved.value.title} · ${brand}`,
  )

  // Alternate language links: satu entri per locale + x-default ke bahasa utama.
  const alternateLinks = computed(() => {
    const available = (locales.value as Array<{ code: string; language?: string }>)
    const links = available.map(item => ({
      rel: 'alternate',
      hreflang: item.language ?? item.code,
      href: `${siteUrl}${localePath(route.path, item.code)}`,
    }))

    links.push({
      rel: 'alternate',
      hreflang: 'x-default',
      href: `${siteUrl}${localePath(route.path, 'id')}`,
    })

    return links
  })

  useHead(() => ({
    htmlAttrs: { lang: locale.value === 'en' ? 'en-US' : 'id-ID' },
    link: [{ rel: 'canonical', href: canonical.value }, ...alternateLinks.value],
    meta: resolved.value.keywords?.length
      ? [{ name: 'keywords', content: resolved.value.keywords.join(', ') }]
      : [],
  }))

  useSeoMeta({
    title: () => fullTitle.value,
    description: () => resolved.value.description,
    robots: () => (resolved.value.noindex ? 'noindex, nofollow' : 'index, follow'),

    ogTitle: () => fullTitle.value,
    ogDescription: () => resolved.value.description,
    ogType: () => resolved.value.type ?? 'website',
    ogUrl: () => canonical.value,
    ogImage: () => ogImage.value,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: () => fullTitle.value,
    ogImageType: 'image/jpeg',
    // WhatsApp memeriksa og:image:secure_url lebih dulu sebelum og:image.
    ogImageSecureUrl: () => ogImage.value,
    ogSiteName: brand,
    ogLocale: () => (locale.value === 'en' ? 'en_US' : 'id_ID'),
    ogLocaleAlternate: () => (locale.value === 'en' ? ['id_ID'] : ['en_US']),

    twitterCard: 'summary_large_image',
    twitterTitle: () => fullTitle.value,
    twitterDescription: () => resolved.value.description,
    twitterImage: () => ogImage.value,
  })

  return { canonical, fullTitle, siteUrl, t }
}

/** Tambahkan blok JSON-LD (schema.org) ke `<head>`. */
export function useJsonLd(schema: MaybeRefOrGetter<Record<string, unknown>>) {
  useHead(() => ({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify(toValue(schema)),
      },
    ],
  }))
}
