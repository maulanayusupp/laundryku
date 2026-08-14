<script setup lang="ts">
import { LEGAL_EFFECTIVE_DATE } from '#shared/config/site'

/**
 * Kerangka dokumen legal.
 *
 * Isi dokumen sepenuhnya berasal dari file locale pada namespace
 * `legal.<doc>`, sehingga versi Indonesia dan English selalu punya struktur
 * yang sama. Menambah pasal cukup dengan menambah entri di kedua file locale —
 * tidak ada perubahan kode yang diperlukan.
 */
const props = defineProps<{
  /** Nama dokumen di locale, mis. `terms`, `privacy`. */
  doc: 'terms' | 'privacy' | 'cookies' | 'refund' | 'accessibility'
}>()

const { t, tm, rt, locale } = useI18n()
const business = useBusinessInfo()

interface RawSection {
  title: unknown
  body?: Record<string, unknown>
}

const sections = computed(() => {
  const raw = tm(`legal.${props.doc}.sections`) as Record<string, RawSection>

  return Object.entries(raw ?? {}).map(([key, section]) => ({
    id: `${props.doc}-${key}`,
    title: rt(section.title as string),
    body: Object.values(section.body ?? {}).map(entry => rt(entry as string)),
  }))
})

const effectiveDate = computed(() => formatDate(LEGAL_EFFECTIVE_DATE, locale.value))
const title = computed(() => t(`legal.${props.doc}.title`))
const intro = computed(() => t(`legal.${props.doc}.intro`))

useSeo(() => ({
  title: t(`legal.${props.doc}.seo.title`),
  description: t(`legal.${props.doc}.seo.description`),
  type: 'article',
}))

const breadcrumb = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.compliance'), to: '/compliance' },
  { label: title.value },
])
</script>

<template>
  <div>
    <PageHead :eyebrow="t('nav.compliance')" :title="title" :text="intro">
      <template #breadcrumb>
        <AppBreadcrumb :items="breadcrumb" />
      </template>
    </PageHead>

    <section class="content-page">
      <div class="content-page__inner">
        <div class="legal-layout">
          <nav class="legal-toc" :aria-label="t('legal.tocTitle')">
            <p class="legal-toc__title">
              {{ t('legal.tocTitle') }}
            </p>
            <a
              v-for="(section, index) in sections"
              :key="section.id"
              class="legal-toc__link"
              :href="`#${section.id}`"
            >
              {{ index + 1 }}. {{ section.title }}
            </a>
          </nav>

          <article class="legal-body">
            <div class="legal-meta">
              <span>{{ t('legal.effectiveDate') }}: {{ effectiveDate }}</span>
              <NuxtLinkLocale to="/compliance" class="link-underline">
                {{ t('legal.backToCompliance') }}
              </NuxtLinkLocale>
            </div>

            <div class="prose">
              <p>{{ intro }}</p>

              <section
                v-for="(section, index) in sections"
                :id="section.id"
                :key="section.id"
                class="legal-section"
              >
                <h2>{{ index + 1 }}. {{ section.title }}</h2>
                <ul v-if="section.body.length">
                  <li v-for="(paragraph, position) in section.body" :key="position">
                    {{ paragraph }}
                  </li>
                </ul>
              </section>

              <hr class="divider">

              <p>
                {{ t('legal.contactLine', { email: business.email }) }}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>
