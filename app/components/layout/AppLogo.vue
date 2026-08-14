<script setup lang="ts">
/**
 * Logo LaundryKu: tetesan air dengan gradasi emas–mint di atas cakram malam.
 * Bentuknya identik dengan favicon (dibuat oleh scripts/generate-assets.mjs),
 * supaya identitas visualnya konsisten di tab browser dan di halaman.
 */
withDefaults(defineProps<{
  /** Sembunyikan teks nama brand, hanya tampilkan monogram. */
  markOnly?: boolean
}>(), {
  markOnly: false,
})

const localePath = useLocalePath()
const { t } = useI18n()
const gradientId = useId()
</script>

<template>
  <NuxtLink :to="localePath('/')" class="brand" :aria-label="t('brand.name')">
    <svg class="brand__mark" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient :id="`drop-${gradientId}`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#63E6BE" />
          <stop offset="100%" stop-color="#D8B36A" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#0B1120" />
      <circle cx="32" cy="34" r="18" fill="none" stroke="#D8B36A" stroke-opacity="0.55" stroke-width="2.5" />
      <path
        d="M32 12 C 40 24, 46 29, 46 36 A 14 14 0 0 1 18 36 C 18 29, 24 24, 32 12 Z"
        :fill="`url(#drop-${gradientId})`"
      />
      <circle cx="26" cy="34" r="4" fill="#0B1120" fill-opacity="0.35" />
      <circle cx="38" cy="41" r="2.5" fill="#0B1120" fill-opacity="0.28" />
    </svg>

    <span v-if="!markOnly" class="brand__text">
      <span class="brand__name">{{ t('brand.name') }}</span>
      <span class="brand__tagline">{{ t('brand.tagline') }}</span>
    </span>
  </NuxtLink>
</template>
