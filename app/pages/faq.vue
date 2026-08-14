<script setup lang="ts">
/** Halaman FAQ lengkap. */
const { t } = useI18n()
const { items, jsonLd } = useFaq()

useSeo(() => ({
  title: t('faq.seo.title'),
  description: t('faq.seo.description'),
  type: 'website',
}))

useJsonLd(jsonLd)

const breadcrumb = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.faq') },
])
</script>

<template>
  <div>
    <PageHead
      :eyebrow="t('faq.head.eyebrow')"
      :title="t('faq.head.title')"
      :text="t('faq.head.text')"
    >
      <template #breadcrumb>
        <AppBreadcrumb :items="breadcrumb" />
      </template>
    </PageHead>

    <section class="content-page">
      <div class="content-page__inner">
        <div class="faq-page__layout">
          <aside class="faq-page__aside">
            <h2 class="heading-2">
              {{ t('faq.asideTitle') }}
            </h2>
            <p class="text-muted">
              {{ t('faq.asideText') }}
            </p>
            <BaseButton variant="ink" to="/contact" icon-right="arrowRight">
              {{ t('common.contactUs') }}
            </BaseButton>
            <BaseButton variant="outline" to="/compliance">
              {{ t('nav.compliance') }}
            </BaseButton>
          </aside>

          <BaseAccordion :items="items" default-open="faq-0" />
        </div>
      </div>
    </section>

    <CtaBand />
  </div>
</template>
