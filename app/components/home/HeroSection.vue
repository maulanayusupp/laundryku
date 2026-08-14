<script setup lang="ts">
import { findPackageBySlug } from '#shared/catalog'

/**
 * Hero beranda.
 *
 * Tumpukan kartu di sisi kanan bergerak halus mengikuti kursor. Nilai
 * pergerakan ditulis ke CSS custom property `--px` / `--py`; transform-nya
 * sendiri didefinisikan di `pages/_home.scss`.
 * Efek ini dilewati bila pengguna mengaktifkan gerakan minimal.
 */
const { t } = useI18n()
const { packageText } = useCatalogContent()

const stackRef = ref<HTMLElement | null>(null)
const sealId = useId()

/** Tiga paket yang ditampilkan sebagai kartu hero. */
const heroSlugs = ['vanilla-cashmere', 'midnight-jasmine', 'sea-salt-breeze'] as const

const heroCards = computed(() =>
  heroSlugs
    .map(slug => findPackageBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map(item => ({
      slug: item.slug,
      image: item.image,
      name: packageText(item).name,
    })))

let prefersReducedMotion = false

function handlePointerMove(event: PointerEvent) {
  if (prefersReducedMotion || !stackRef.value) return

  const bounds = stackRef.value.getBoundingClientRect()
  const x = (event.clientX - bounds.left) / bounds.width - 0.5
  const y = (event.clientY - bounds.top) / bounds.height - 0.5

  stackRef.value.style.setProperty('--px', x.toFixed(3))
  stackRef.value.style.setProperty('--py', y.toFixed(3))
}

function resetParallax() {
  stackRef.value?.style.setProperty('--px', '0')
  stackRef.value?.style.setProperty('--py', '0')
}

onMounted(() => {
  prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', handlePointerMove)
})
</script>

<template>
  <section class="hero theme-dark" @pointerleave="resetParallax">
    <div class="hero__bg" aria-hidden="true">
      <span class="hero__grid" />
      <span class="hero__orb hero__orb--gold" />
      <span class="hero__orb hero__orb--mint" />
      <span class="hero__orb hero__orb--blush" />
    </div>
    <span class="noise-overlay" aria-hidden="true" />

    <div class="hero__inner">
      <div class="hero__content">
        <p class="eyebrow">
          <BaseIcon name="sparkle" :size="14" />
          {{ t('home.hero.eyebrow') }}
        </p>

        <h1 class="hero__title">
          <span class="hero__title-line">{{ t('home.hero.titleLine1') }}</span>
          <span class="hero__title-line">{{ t('home.hero.titleLine2') }}</span>
          <span class="hero__title-line hero__title-italic">{{ t('home.hero.titleItalic') }}</span>
        </h1>

        <p class="hero__lede">
          {{ t('home.hero.lede') }}
        </p>

        <div class="hero__actions">
          <BaseButton variant="primary" size="lg" to="/services" icon-right="arrowRight">
            {{ t('home.hero.primaryCta') }}
          </BaseButton>
          <BaseButton variant="ghost" size="lg" on-dark href="#estimator">
            {{ t('home.hero.secondaryCta') }}
          </BaseButton>
        </div>

        <dl class="hero__facts">
          <div v-for="key in ['packages', 'fragrances', 'express']" :key="key">
            <dt class="hero__fact-value">
              {{ t(`home.hero.facts.${key}.value`) }}
            </dt>
            <dd class="hero__fact-label">
              {{ t(`home.hero.facts.${key}.label`) }}
            </dd>
          </div>
        </dl>
      </div>

      <div class="hero__visual">
        <div ref="stackRef" class="hero__stack">
          <figure
            v-for="(card, index) in heroCards"
            :key="card.slug"
            class="hero__card"
            :class="[
              index === 0 ? 'hero__card--back' : index === 1 ? 'hero__card--mid' : 'hero__card--front',
              `pkg-theme--${card.slug}`,
            ]"
          >
            <img
              :src="card.image"
              :alt="card.name"
              width="900"
              height="1125"
              :loading="index === 0 ? 'eager' : 'lazy'"
              decoding="async"
            >
            <figcaption class="hero__card-label">
              {{ card.name }}
            </figcaption>
          </figure>
        </div>

        <svg class="hero__seal" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <path
              :id="`seal-${sealId}`"
              d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"
              fill="none"
            />
          </defs>
          <text>
            <textPath :href="`#seal-${sealId}`">
              {{ t('home.hero.seal') }} {{ t('home.hero.seal') }}
            </textPath>
          </text>
        </svg>
      </div>
    </div>

    <p class="hero__scroll-cue" aria-hidden="true">
      {{ t('home.hero.scroll') }}
    </p>
  </section>
</template>
