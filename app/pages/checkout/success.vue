<script setup lang="ts">
import { useOrderConfirmation } from '~/composables/useOrderConfirmation'

/**
 * Halaman konfirmasi pesanan.
 * Halaman ini tidak diindeks dan tidak menampilkan data apa pun bila dibuka
 * langsung tanpa melewati proses checkout.
 */
definePageMeta({
  headerOnDark: true,
})

const { t, locale } = useI18n()
const confirmation = useOrderConfirmation()

useSeo(() => ({
  title: t('checkout.success.seo.title'),
  description: t('checkout.success.seo.description'),
  noindex: true,
}))

const summaryRows = computed(() => {
  if (!confirmation.value) return []
  const { summary } = confirmation.value
  return [
    { label: t('cart.subtotal'), value: formatCurrency(summary.itemsTotal, locale.value) },
    {
      label: t('cart.delivery'),
      value: summary.deliveryFee === 0
        ? t('common.free')
        : formatCurrency(summary.deliveryFee, locale.value),
    },
    { label: t('cart.total'), value: formatCurrency(summary.total, locale.value) },
  ]
})

const STEP_KEYS = ['0', '1', '2'] as const
</script>

<template>
  <section class="order-success theme-dark">
    <span class="noise-overlay" aria-hidden="true" />

    <div class="order-success__inner">
      <template v-if="confirmation">
        <span class="order-success__seal" aria-hidden="true">
          <BaseIcon name="check" :size="42" />
        </span>

        <p class="eyebrow">
          {{ t('checkout.success.eyebrow') }}
        </p>
        <h1 class="display-3">
          {{ t('checkout.success.title') }}
        </h1>
        <p class="hero__lede">
          {{ t('checkout.success.text') }}
        </p>

        <p class="body-sm text-muted">
          {{ t('checkout.success.referenceLabel') }}
        </p>
        <p class="order-success__reference">
          <BaseIcon name="document" :size="18" />
          {{ confirmation.reference }}
        </p>
        <p class="body-sm text-muted">
          {{ t('checkout.success.saveNote') }}
        </p>

        <!-- Bukan tabel semantik: hanya daftar ringkasan, jadi tanpa role tabel. -->
        <div class="summary">
          <div
            v-for="(row, index) in summaryRows"
            :key="row.label"
            class="summary__row"
            :class="{ 'summary__row--total': index === summaryRows.length - 1 }"
          >
            <span>{{ row.label }}</span>
            <span class="summary__value">{{ row.value }}</span>
          </div>
        </div>

        <div class="order-success__next">
          <article v-for="(key, index) in STEP_KEYS" :key="key" class="order-success__step">
            <span class="eyebrow">{{ String(index + 1).padStart(2, '0') }}</span>
            <h2 class="order-success__step-title">
              {{ t(`checkout.success.nextSteps.${key}.title`) }}
            </h2>
            <p>{{ t(`checkout.success.nextSteps.${key}.text`) }}</p>
          </article>
        </div>

        <div class="cluster">
          <BaseButton variant="primary" to="/services" icon-right="arrowRight">
            {{ t('common.continueShopping') }}
          </BaseButton>
          <BaseButton variant="ghost" on-dark to="/">
            {{ t('common.backToHome') }}
          </BaseButton>
        </div>
      </template>

      <template v-else>
        <h1 class="display-3">
          {{ t('checkout.success.title') }}
        </h1>
        <p class="hero__lede">
          {{ t('checkout.success.noOrder') }}
        </p>
        <BaseButton variant="primary" to="/services">
          {{ t('common.seeAllPackages') }}
        </BaseButton>
      </template>
    </div>
  </section>
</template>
