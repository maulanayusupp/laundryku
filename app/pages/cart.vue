<script setup lang="ts">
import { DELIVERY } from '#shared/config/site'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'

/** Halaman keranjang penuh. */
const cart = useCartStore()
const ui = useUiStore()
const { t, locale } = useI18n()
const { packageText, price, unitShort, fragranceText, addOnText, turnaroundLabel } = useCatalogContent()

useSeo(() => ({
  title: t('cart.seo.title'),
  description: t('cart.seo.description'),
  noindex: true,
}))

const remainingForFreeDelivery = computed(() =>
  Math.max(0, DELIVERY.freeThreshold - cart.itemsTotal))

const remainingLabel = computed(() => formatCurrency(remainingForFreeDelivery.value, locale.value))

function removeLine(key: string) {
  cart.removeItem(key)
  ui.notify('toast.removedFromCart', 'info')
}

function clearCart() {
  cart.clear()
  ui.notify('toast.cartCleared', 'info')
}

const breadcrumb = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('cart.title') },
])
</script>

<template>
  <div>
    <PageHead :eyebrow="t('nav.cart')" :title="t('cart.title')">
      <template #breadcrumb>
        <AppBreadcrumb :items="breadcrumb" />
      </template>
    </PageHead>

    <section class="cart-page">
      <div class="container">
        <div v-if="!cart.isEmpty" class="cart-page__layout">
          <div class="cart-table">
            <div class="cart-table__head">
              <h2 class="heading-3">
                {{ t('cart.itemCount', { count: cart.count }) }}
              </h2>
              <button type="button" class="cart-line__remove" @click="clearCart">
                {{ t('cart.clear') }}
              </button>
            </div>

            <article
              v-for="line in cart.lines"
              :key="line.key"
              class="cart-row"
              :class="`pkg-theme--${line.packageSlug}`"
            >
              <div class="cart-row__media">
                <img
                  :src="line.laundryPackage.image"
                  :alt="packageText(line.laundryPackage).name"
                  width="900"
                  height="1125"
                  loading="lazy"
                >
              </div>

              <div class="cart-row__body">
                <h3 class="cart-row__title">
                  {{ packageText(line.laundryPackage).name }}
                </h3>
                <p class="body-sm text-muted">
                  {{ packageText(line.laundryPackage).tagline }}
                </p>

                <p class="cart-line__meta">
                  <span v-if="line.fragrance" class="badge badge--soft">
                    {{ fragranceText(line.fragrance).name }}
                  </span>
                  <span class="badge badge--soft">
                    {{ turnaroundLabel(line.laundryPackage.turnaroundHours) }}
                  </span>
                  <span
                    v-for="addOn in line.addOns"
                    :key="addOn.id"
                    class="badge badge--soft"
                  >
                    {{ addOnText(addOn).name }}
                  </span>
                </p>

                <div class="cart-row__controls">
                  <BaseQuantity
                    :model-value="line.quantity"
                    :min="line.laundryPackage.minOrder"
                    :max="200"
                    :unit="unitShort(line.laundryPackage.unit)"
                    @update:model-value="cart.setQuantity(line.key, $event)"
                  />
                  <button
                    type="button"
                    class="cart-line__remove"
                    :aria-label="t('cart.removeItem')"
                    @click="removeLine(line.key)"
                  >
                    {{ t('common.remove') }}
                  </button>
                </div>
              </div>

              <div class="cart-row__aside">
                <span class="cart-row__price">{{ price(line.subtotal) }}</span>
                <span class="cart-row__unit">
                  {{ price(line.unitPrice) }} / {{ unitShort(line.laundryPackage.unit) }}
                </span>
              </div>
            </article>
          </div>

          <aside class="order-summary">
            <h2 class="order-summary__title">
              {{ t('cart.summaryTitle') }}
            </h2>

            <fieldset class="fieldset">
              <legend class="fieldset__legend">
                {{ t('cart.deliveryMethod') }}
              </legend>
              <label class="option-card">
                <input
                  class="option-card__input"
                  type="radio"
                  name="delivery-method"
                  value="pickup"
                  :checked="cart.deliveryMethod === 'pickup'"
                  @change="cart.setDeliveryMethod('pickup')"
                >
                <span class="option-card__body">
                  <span class="option-card__title">{{ t('cart.pickup') }}</span>
                </span>
              </label>
              <label class="option-card">
                <input
                  class="option-card__input"
                  type="radio"
                  name="delivery-method"
                  value="dropoff"
                  :checked="cart.deliveryMethod === 'dropoff'"
                  @change="cart.setDeliveryMethod('dropoff')"
                >
                <span class="option-card__body">
                  <span class="option-card__title">{{ t('cart.dropoff') }}</span>
                </span>
              </label>
            </fieldset>

            <div class="summary">
              <div class="summary__row">
                <span>{{ t('cart.subtotal') }}</span>
                <span class="summary__value">{{ price(cart.itemsTotal) }}</span>
              </div>
              <div class="summary__row">
                <span>{{ t('cart.delivery') }}</span>
                <span
                  class="summary__value"
                  :class="{ 'summary__value--free': cart.deliveryFee === 0 }"
                >
                  {{ cart.deliveryFee === 0 ? t('common.free') : price(cart.deliveryFee) }}
                </span>
              </div>
              <div class="summary__row summary__row--total">
                <span>{{ t('cart.total') }}</span>
                <span class="summary__total">{{ price(cart.total) }}</span>
              </div>
            </div>

            <p v-if="remainingForFreeDelivery > 0 && cart.deliveryMethod === 'pickup'" class="alert alert--info">
              <BaseIcon name="truck" class="alert__icon" />
              {{ t('cart.freeDeliveryHint', { amount: remainingLabel }) }}
            </p>

            <BaseButton variant="primary" block size="lg" to="/checkout" icon-right="arrowRight">
              {{ t('common.checkout') }}
            </BaseButton>
            <BaseButton variant="ghost" block to="/services">
              {{ t('common.continueShopping') }}
            </BaseButton>

            <p class="order-summary__note">
              {{ t('cart.priceNote') }}
            </p>
          </aside>
        </div>

        <div v-else class="empty-state">
          <BaseIcon name="cart" class="empty-state__icon" :size="56" />
          <h2 class="empty-state__title">
            {{ t('cart.emptyTitle') }}
          </h2>
          <p class="empty-state__text">
            {{ t('cart.emptyText') }}
          </p>
          <BaseButton variant="primary" to="/services" icon-right="arrowRight">
            {{ t('common.seeAllPackages') }}
          </BaseButton>
        </div>
      </div>
    </section>
  </div>
</template>
