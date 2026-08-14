<script setup lang="ts">
import type { NuxtError } from '#app'

/**
 * Halaman error global (404 dan kesalahan server).
 * Dirender di luar layout utama, jadi header/footer tidak ikut tampil.
 */
const props = defineProps<{
  error: NuxtError
}>()

const { t } = useI18n()
const localePath = useLocalePath()

const isNotFound = computed(() => props.error.statusCode === 404)

const title = computed(() => (isNotFound.value ? t('errors.notFoundTitle') : t('errors.generalTitle')))
const text = computed(() => (isNotFound.value ? t('errors.notFoundText') : t('errors.generalText')))

function goHome() {
  clearError({ redirect: localePath('/') })
}
</script>

<template>
  <div class="error-page theme-dark">
    <span class="noise-overlay" aria-hidden="true" />

    <div class="error-page__inner">
      <p class="error-page__code">
        {{ error.statusCode }}
      </p>
      <h1 class="heading-1">
        {{ title }}
      </h1>
      <p class="hero__lede">
        {{ text }}
      </p>

      <div class="cluster">
        <BaseButton variant="primary" @click="goHome">
          {{ t('common.backToHome') }}
        </BaseButton>
        <BaseButton variant="ghost" on-dark :to="'/services'">
          {{ t('common.seeAllPackages') }}
        </BaseButton>
      </div>
    </div>
  </div>
</template>
