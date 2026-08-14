<script setup lang="ts">
import { LEGAL_EFFECTIVE_DATE } from '#shared/config/site'

/**
 * Halaman kepatuhan — pusat seluruh dokumen legal dan komitmen operasional.
 * Halaman ini WAJIB diperbarui setiap kali ada perubahan aturan, fitur, atau
 * praktik data (lihat CLAUDE.md).
 */
const { t, locale } = useI18n()
const { legalNav } = useNavigation()

useSeo(() => ({
  title: t('compliance.seo.title'),
  description: t('compliance.seo.description'),
  type: 'website',
}))

const DOCUMENT_KEYS = ['terms', 'privacy', 'cookies', 'refund', 'accessibility'] as const
const DOCUMENT_ICONS = ['document', 'lock', 'info', 'refresh', 'users'] as const
const COMMITMENT_KEYS = ['0', '1', '2', '3'] as const
const STATUS_KEYS = ['0', '1', '2'] as const

const documents = computed(() =>
  DOCUMENT_KEYS.map((key, index) => ({
    key,
    icon: DOCUMENT_ICONS[index],
    title: t(`compliance.documents.${key}.title`),
    text: t(`compliance.documents.${key}.text`),
    path: legalNav.value[index]?.path ?? '/',
  })))

const effectiveDate = computed(() => formatDate(LEGAL_EFFECTIVE_DATE, locale.value))

const breadcrumb = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.compliance') },
])
</script>

<template>
  <div>
    <PageHead
      :eyebrow="t('compliance.head.eyebrow')"
      :title="t('compliance.head.title')"
      :text="t('compliance.head.text')"
    >
      <template #breadcrumb>
        <AppBreadcrumb :items="breadcrumb" />
      </template>
    </PageHead>

    <section class="content-page">
      <div class="content-page__inner stack">
        <SectionHead :title="t('compliance.documentsTitle')" />

        <div class="about-values">
          <NuxtLink
            v-for="(document, index) in documents"
            :key="document.key"
            v-reveal="{ delay: index * 70 }"
            :to="document.path"
            class="value-card"
          >
            <span class="value-card__icon" aria-hidden="true">
              <BaseIcon :name="document.icon" />
            </span>
            <h2 class="value-card__title">
              {{ document.title }}
            </h2>
            <p class="value-card__text">
              {{ document.text }}
            </p>
            <span class="link-underline">
              {{ t('common.readDocument') }}
              <BaseIcon name="arrowRight" :size="15" />
            </span>
          </NuxtLink>
        </div>

        <hr class="divider">

        <SectionHead :title="t('compliance.commitmentsTitle')" />

        <div class="about-values">
          <article
            v-for="(key, index) in COMMITMENT_KEYS"
            :key="key"
            v-reveal="{ delay: index * 70 }"
            class="value-card"
          >
            <h3 class="value-card__title">
              {{ t(`compliance.commitments.${key}.title`) }}
            </h3>
            <p class="value-card__text">
              {{ t(`compliance.commitments.${key}.text`) }}
            </p>
          </article>
        </div>

        <hr class="divider">

        <div class="surface-card">
          <h2 class="heading-2">
            {{ t('compliance.statusTitle') }}
          </h2>
          <p class="text-muted">
            {{ t('compliance.statusText') }}
          </p>
          <div class="prose">
            <ul>
              <li v-for="key in STATUS_KEYS" :key="key">
                {{ t(`compliance.statusItems.${key}`) }}
              </li>
            </ul>
          </div>
          <p class="body-sm text-muted">
            {{ t('legal.effectiveDate') }}: {{ effectiveDate }}
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
