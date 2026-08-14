<script setup lang="ts">
import { FRAGRANCES } from '#shared/catalog'

/**
 * "Ruang Aroma" — pemilih aroma interaktif.
 * Warna aura & inti dial mengikuti kelas tema `scent-theme--<id>` di SCSS,
 * sehingga tidak ada warna yang ditulis inline dari JavaScript.
 */
const { t } = useI18n()
const { fragranceText } = useCatalogContent()

const activeId = ref(FRAGRANCES[0]!.id)

const active = computed(() =>
  FRAGRANCES.find(item => item.id === activeId.value) ?? FRAGRANCES[0]!)

const activeText = computed(() => fragranceText(active.value))
</script>

<template>
  <section class="fragrance-lab theme-dark" :class="`scent-theme--${active.id}`">
    <span class="fragrance-lab__aura" aria-hidden="true" />
    <span class="noise-overlay" aria-hidden="true" />

    <div class="fragrance-lab__inner">
      <div class="fragrance-lab__dial" aria-hidden="true">
        <span class="fragrance-lab__ring" />
        <span class="fragrance-lab__ring fragrance-lab__ring--inner" />
        <span class="fragrance-lab__ring fragrance-lab__ring--pulse" />
        <div class="fragrance-lab__core">
          <p class="fragrance-lab__core-name">
            {{ activeText.name }}
          </p>
        </div>
      </div>

      <div class="fragrance-lab__content">
        <p class="eyebrow">
          <BaseIcon name="droplet" :size="14" />
          {{ t('home.fragranceLab.eyebrow') }}
        </p>
        <h2 class="section-head__title">
          {{ t('home.fragranceLab.title') }}
        </h2>
        <p class="hero__lede">
          {{ t('home.fragranceLab.text') }}
        </p>

        <div class="fragrance-lab__options" role="tablist" :aria-label="t('home.fragranceLab.eyebrow')">
          <button
            v-for="fragrance in FRAGRANCES"
            :key="fragrance.id"
            type="button"
            role="tab"
            class="chip chip--on-dark"
            :class="[`scent-theme--${fragrance.id}`, { 'is-active': fragrance.id === activeId }]"
            :aria-selected="fragrance.id === activeId"
            @click="activeId = fragrance.id"
          >
            <span class="chip__dot" aria-hidden="true" />
            {{ fragranceText(fragrance).name }}
          </button>
        </div>

        <p class="fragrance-lab__note" role="status" aria-live="polite">
          {{ activeText.note }}
        </p>

        <p class="body-sm text-muted">
          {{ t('home.fragranceLab.hint') }}
        </p>
      </div>
    </div>
  </section>
</template>
