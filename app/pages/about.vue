<script setup lang="ts">
import { findPackageBySlug } from '#shared/catalog'

/** Halaman Tentang Kami. */
const { t } = useI18n()

useSeo(() => ({
  title: t('about.seo.title'),
  description: t('about.seo.description'),
  type: 'website',
}))

const VALUE_KEYS = ['0', '1', '2', '3'] as const
const VALUE_ICONS = ['wallet', 'shield', 'shirt', 'lock'] as const
const STATUS_KEYS = ['0', '1', '2', '3'] as const

const storyImage = computed(() => findPackageBySlug('midnight-jasmine'))
const valuesImage = computed(() => findPackageBySlug('cotton-cloud'))

const breadcrumb = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.about') },
])
</script>

<template>
  <div>
    <PageHead
      :eyebrow="t('about.head.eyebrow')"
      :title="t('about.head.title')"
      :text="t('about.head.text')"
    >
      <template #breadcrumb>
        <AppBreadcrumb :items="breadcrumb" />
      </template>
    </PageHead>

    <section class="content-page">
      <div class="content-page__inner stack">
        <div v-reveal class="about-story">
          <div class="stack">
            <h2 class="heading-1">
              {{ t('about.story.title') }}
            </h2>
            <p class="lede">
              {{ t('about.story.paragraph1') }}
            </p>
            <p class="lede">
              {{ t('about.story.paragraph2') }}
            </p>
            <p class="lede">
              {{ t('about.story.paragraph3') }}
            </p>
          </div>

          <figure v-if="storyImage" class="about-story__media" :class="`pkg-theme--${storyImage.slug}`">
            <img
              :src="storyImage.image"
              :alt="t('about.story.title')"
              width="900"
              height="1125"
              loading="lazy"
            >
          </figure>
        </div>

        <hr class="divider">

        <div class="stack">
          <SectionHead :title="t('about.values.title')" />
          <div class="about-values">
            <article
              v-for="(key, index) in VALUE_KEYS"
              :key="key"
              v-reveal="{ delay: index * 80 }"
              class="value-card"
            >
              <span class="value-card__icon" aria-hidden="true">
                <BaseIcon :name="VALUE_ICONS[index]" />
              </span>
              <h3 class="value-card__title">
                {{ t(`about.values.items.${key}.title`) }}
              </h3>
              <p class="value-card__text">
                {{ t(`about.values.items.${key}.text`) }}
              </p>
            </article>
          </div>
        </div>

        <hr class="divider">

        <div v-reveal class="about-story about-story--reverse">
          <div class="stack">
            <h2 class="heading-1">
              {{ t('about.status.title') }}
            </h2>
            <p class="lede">
              {{ t('about.status.text') }}
            </p>
            <div class="prose">
              <ul>
                <li v-for="key in STATUS_KEYS" :key="key">
                  {{ t(`about.status.items.${key}`) }}
                </li>
              </ul>
            </div>
          </div>

          <figure v-if="valuesImage" class="about-story__media" :class="`pkg-theme--${valuesImage.slug}`">
            <img
              :src="valuesImage.image"
              :alt="t('about.status.title')"
              width="900"
              height="1125"
              loading="lazy"
            >
          </figure>
        </div>

        <div class="surface-card surface-card--accent">
          <h2 class="heading-3">
            {{ t('about.contactCta.title') }}
          </h2>
          <p class="text-muted">
            {{ t('about.contactCta.text') }}
          </p>
          <div class="cluster">
            <BaseButton variant="ink" to="/contact" icon-right="arrowRight">
              {{ t('about.contactCta.cta') }}
            </BaseButton>
            <BaseButton variant="outline" to="/compliance">
              {{ t('nav.compliance') }}
            </BaseButton>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
