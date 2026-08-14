<script setup lang="ts">
import { OPERATING_HOURS } from '#shared/config/site'
import { useCartStore } from '~/stores/cart'

/**
 * Root aplikasi.
 *
 * Bertanggung jawab atas dua hal global:
 * 1. Hidrasi keranjang dari localStorage setelah mount (menghindari mismatch).
 * 2. JSON-LD organisasi + situs yang berlaku untuk seluruh halaman.
 */
const cart = useCartStore()
const business = useBusinessInfo()
const config = useRuntimeConfig()
const { locale, t } = useI18n()

onMounted(() => cart.hydrate())

const siteUrl = (config.public.siteUrl as string).replace(/\/$/, '')

useJsonLd(() => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${siteUrl}#business`,
  'name': business.value.brandName,
  'description': t('brand.promise'),
  'url': siteUrl,
  'email': business.value.email,
  'image': `${siteUrl}/images/og/cover.jpg`,
  'logo': `${siteUrl}/android-chrome-512x512.png`,
  'inLanguage': locale.value === 'en' ? 'en-US' : 'id-ID',
  'priceRange': 'Rp9.000 - Rp150.000',
  'areaServed': { '@type': 'Country', 'name': 'Indonesia' },
  // Hanya field yang datanya benar-benar tersedia yang disertakan.
  ...(business.value.phone ? { telephone: business.value.phone } : {}),
  ...(business.value.addressLine
    ? {
        address: {
          '@type': 'PostalAddress',
          'streetAddress': business.value.addressLine,
          'addressLocality': business.value.city,
          'postalCode': business.value.postalCode,
          'addressCountry': business.value.country,
        },
      }
    : {}),
  'openingHoursSpecification': OPERATING_HOURS.map(entry => ({
    '@type': 'OpeningHoursSpecification',
    'dayOfWeek': `https://schema.org/${entry.day.charAt(0).toUpperCase()}${entry.day.slice(1)}`,
    'opens': entry.open,
    'closes': entry.close,
  })),
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
