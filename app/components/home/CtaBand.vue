<script setup lang="ts">
/** Pita ajakan penutup halaman. */
const { t } = useI18n()
</script>

<template>
  <section class="cta-band theme-dark">
    <span class="cta-band__glow" aria-hidden="true" />
    <span class="noise-overlay" aria-hidden="true" />

    <div class="cta-band__inner">
      <p class="eyebrow">
        <BaseIcon name="sparkle" :size="14" />
        {{ t('brand.tagline') }}
      </p>
      <h2 class="cta-band__title">
        {{ t('home.cta.title') }}
      </h2>
      <p class="hero__lede">
        {{ t('home.cta.text') }}
      </p>
      <div class="cluster">
        <BaseButton variant="primary" size="lg" to="/services" icon-right="arrowRight">
          {{ t('home.cta.primary') }}
        </BaseButton>
        <BaseButton variant="ghost" size="lg" on-dark to="/contact">
          {{ t('home.cta.secondary') }}
        </BaseButton>
      </div>
    </div>
  </section>
</template>
