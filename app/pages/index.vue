<script setup lang="ts">
/** Beranda. */
const { t } = useI18n()

useSeo(() => ({
  title: t('home.seo.title'),
  description: t('home.seo.description'),
  type: 'website',
}))

// Rich result FAQ diambil dari lima pertanyaan yang ditampilkan di beranda.
const { jsonLd } = useFaq(5)
useJsonLd(jsonLd)
</script>

<template>
  <div>
    <HeroSection />
    <MarqueeStrip />
    <PromiseSection />
    <SignatureSection />
    <FragranceLab />
    <EstimatorSection />
    <ProcessSection />
    <HomeFaq />
    <CtaBand />
  </div>
</template>
