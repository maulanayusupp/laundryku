<script setup lang="ts">
import { DELIVERY } from '#shared/config/site'
import { PACKAGES, findPackageBySlug } from '#shared/catalog'
import { calculateDeliveryFee } from '#shared/utils/pricing'

/**
 * Kalkulator estimasi biaya.
 *
 * Perhitungan memakai helper yang sama dengan keranjang dan server
 * (`shared/utils/pricing.ts`), jadi angka di sini konsisten dengan checkout.
 * Teks pendamping menegaskan bahwa hasilnya estimasi, bukan tagihan final.
 */
const { t, locale } = useI18n()
const { packageText, unitShort, unitLabel, price } = useCatalogContent()

const selectedSlug = ref(PACKAGES[0]!.slug)
const quantity = ref(PACKAGES[0]!.minOrder)
const rangeRef = ref<HTMLInputElement | null>(null)

const selected = computed(() => findPackageBySlug(selectedSlug.value) ?? PACKAGES[0]!)
const maxQuantity = computed(() => Math.max(selected.value.minOrder * 10, 20))

const itemsTotal = computed(() => selected.value.price * quantity.value)
const deliveryFee = computed(() => calculateDeliveryFee(itemsTotal.value, 'pickup'))
const total = computed(() => itemsTotal.value + deliveryFee.value)

const freeThresholdLabel = computed(() => formatCurrency(DELIVERY.freeThreshold, locale.value))

const packageOptions = computed(() =>
  PACKAGES.map(item => ({ slug: item.slug, name: packageText(item).name })))

/** Isi jalur slider mengikuti nilai — ditulis sebagai custom property. */
function syncRangeProgress() {
  if (!rangeRef.value) return
  const min = selected.value.minOrder
  const ratio = (quantity.value - min) / Math.max(1, maxQuantity.value - min)
  rangeRef.value.style.setProperty('--range-progress', `${Math.round(ratio * 100)}%`)
}

watch([quantity, selectedSlug], () => {
  // Jaga kuantitas tetap berada dalam rentang paket yang dipilih.
  const min = selected.value.minOrder
  if (quantity.value < min) quantity.value = min
  if (quantity.value > maxQuantity.value) quantity.value = maxQuantity.value
  syncRangeProgress()
})

onMounted(syncRangeProgress)
</script>

<template>
  <section id="estimator" class="estimator">
    <div class="container">
      <SectionHead
        :eyebrow="t('home.estimator.eyebrow')"
        :title="t('home.estimator.title')"
        :text="t('home.estimator.text')"
      />

      <div class="estimator__panel" :class="`pkg-theme--${selected.slug}`">
        <div class="estimator__controls">
          <BaseField :label="t('home.estimator.packageLabel')">
            <template #default="{ id }">
              <select :id="id" v-model="selectedSlug" class="select">
                <option v-for="option in packageOptions" :key="option.slug" :value="option.slug">
                  {{ option.name }}
                </option>
              </select>
            </template>
          </BaseField>

          <div class="field">
            <div class="range-head">
              <label class="field__label" for="estimator-quantity">
                {{ t('home.estimator.quantityLabel') }}
              </label>
              <span class="range-head__value">
                {{ quantity }} {{ unitShort(selected.unit) }}
              </span>
            </div>
            <input
              id="estimator-quantity"
              ref="rangeRef"
              v-model.number="quantity"
              class="range"
              type="range"
              :min="selected.minOrder"
              :max="maxQuantity"
              step="1"
            >
            <p class="field__hint">
              {{ t('catalog.minOrder', { count: selected.minOrder, unit: unitLabel(selected.unit) }) }}
            </p>
          </div>

          <BaseButton variant="ink" :to="`/services/${selected.slug}`" icon-right="arrowRight">
            {{ t('home.estimator.cta') }}
          </BaseButton>
        </div>

        <div class="estimator__result theme-dark">
          <p class="eyebrow">
            {{ t('home.estimator.resultLabel') }}
          </p>
          <p class="estimator__amount">
            {{ price(total) }}
          </p>

          <div class="estimator__breakdown">
            <p>
              {{ t('home.estimator.unitPrice') }}: {{ price(selected.price) }} / {{ unitShort(selected.unit) }}
            </p>
            <p>
              {{ quantity }} {{ unitShort(selected.unit) }} = {{ price(itemsTotal) }}
            </p>
            <p>
              {{ t('home.estimator.deliveryLine') }}:
              {{ deliveryFee === 0 ? t('common.free') : price(deliveryFee) }}
            </p>
            <p>{{ t('home.estimator.freeDeliveryNote', { amount: freeThresholdLabel }) }}</p>
          </div>

          <p class="estimator__disclaimer">
            {{ t('home.estimator.disclaimer') }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
