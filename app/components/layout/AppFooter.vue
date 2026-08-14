<script setup lang="ts">
import { PACKAGES } from '#shared/catalog'

/**
 * Footer.
 *
 * Baris kontak hanya dirender bila datanya benar-benar ada di
 * `shared/config/site.ts` — nilai kosong berarti belum dikonfirmasi pemilik
 * usaha, dan tidak boleh diisi data karangan.
 */
const business = useBusinessInfo()
const { mainNav, legalNav } = useNavigation()
const localePath = useLocalePath()
const { locale } = useI18n()
const { packageText } = useCatalogContent()

const year = new Date().getFullYear()

/** Enam paket teratas sebagai jalan pintas di footer. */
const footerPackages = computed(() =>
  PACKAGES.slice(0, 6).map(item => ({
    slug: item.slug,
    name: packageText(item).name,
    path: localePath(`/services/${item.slug}`),
  })))

// `locale` dipakai agar nama paket ikut berubah saat bahasa diganti.
const localeTag = computed(() => locale.value)
</script>

<template>
  <footer class="site-footer" :data-locale="localeTag">
    <span class="site-footer__glow" aria-hidden="true" />

    <div class="site-footer__inner">
      <div class="site-footer__top">
        <div class="site-footer__brand">
          <AppLogo />
          <p class="site-footer__tagline">
            {{ $t('footer.tagline') }}
          </p>
          <div class="footer-contact">
            <p class="footer-contact__row">
              <BaseIcon name="mail" />
              <a :href="business.mailtoLink">{{ business.email }}</a>
            </p>
            <p v-if="business.telLink" class="footer-contact__row">
              <BaseIcon name="phone" />
              <a :href="business.telLink">{{ business.phone }}</a>
            </p>
            <p v-if="business.whatsappLink" class="footer-contact__row">
              <BaseIcon name="phone" />
              <a :href="business.whatsappLink" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </p>
            <p v-if="business.addressLine" class="footer-contact__row">
              <BaseIcon name="mapPin" />
              <span>{{ business.addressLine }}</span>
            </p>
          </div>
        </div>

        <nav class="site-footer__column" :aria-label="$t('footer.explore')">
          <h2 class="site-footer__heading">
            {{ $t('footer.explore') }}
          </h2>
          <NuxtLink :to="localePath('/')" class="site-footer__link">
            {{ $t('nav.home') }}
          </NuxtLink>
          <NuxtLink
            v-for="item in mainNav"
            :key="item.to"
            :to="item.path"
            class="site-footer__link"
          >
            {{ $t(item.labelKey) }}
          </NuxtLink>
        </nav>

        <nav class="site-footer__column" :aria-label="$t('footer.packages')">
          <h2 class="site-footer__heading">
            {{ $t('footer.packages') }}
          </h2>
          <NuxtLink
            v-for="item in footerPackages"
            :key="item.slug"
            :to="item.path"
            class="site-footer__link"
          >
            {{ item.name }}
          </NuxtLink>
        </nav>

        <nav class="site-footer__column" :aria-label="$t('footer.legalTitle')">
          <h2 class="site-footer__heading">
            {{ $t('footer.legalTitle') }}
          </h2>
          <NuxtLink
            v-for="item in legalNav"
            :key="item.to"
            :to="item.path"
            class="site-footer__link"
          >
            {{ $t(item.labelKey) }}
          </NuxtLink>
        </nav>
      </div>

      <div class="site-footer__bottom">
        <p>{{ $t('footer.copyright', { year }) }}</p>
        <p>{{ $t('footer.builtBy', { name: business.ownerName }) }}</p>
        <p>{{ $t('footer.disclaimer') }}</p>
      </div>

      <p class="site-footer__wordmark" aria-hidden="true">
        {{ $t('brand.name') }}
      </p>
    </div>
  </footer>
</template>
