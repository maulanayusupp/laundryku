<script setup lang="ts">
/** Lima pertanyaan teratas di beranda; selebihnya di halaman FAQ. */
const { t } = useI18n()
const { items } = useFaq(5)
</script>

<template>
  <section class="faq-home">
    <div class="faq-home__inner">
      <div class="stack">
        <p class="eyebrow">
          {{ t('home.faq.eyebrow') }}
        </p>
        <h2 class="section-head__title">
          {{ t('home.faq.title') }}
        </h2>
        <BaseButton variant="outline" to="/faq" icon-right="arrowRight">
          {{ t('home.faq.cta') }}
        </BaseButton>
      </div>

      <BaseAccordion :items="items" default-open="faq-0" />
    </div>
  </section>
</template>
