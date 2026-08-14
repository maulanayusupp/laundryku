<script setup lang="ts">
import { DELIVERY } from '#shared/config/site'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'

/**
 * Drawer keranjang.
 *
 * Fokus dipindahkan ke dalam drawer saat dibuka dan dikembalikan ke pemicu saat
 * ditutup, serta Escape menutup drawer — kebutuhan dasar dialog yang aksesibel.
 */
const cart = useCartStore()
const ui = useUiStore()
const localePath = useLocalePath()
const { locale } = useI18n()
const { packageText, price, unitShort, fragranceText, addOnText } = useCatalogContent()

const drawerRef = ref<HTMLElement | null>(null)
let lastFocused: HTMLElement | null = null

const remainingForFreeDelivery = computed(() =>
  Math.max(0, DELIVERY.freeThreshold - cart.itemsTotal))

const freeDeliveryHint = computed(() => formatCurrency(remainingForFreeDelivery.value, locale.value))

function close() {
  cart.closeDrawer()
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

watch(() => cart.isDrawerOpen, async (open) => {
  if (!import.meta.client) return

  document.body.classList.toggle('is-locked', open)

  if (open) {
    lastFocused = document.activeElement as HTMLElement | null
    await nextTick()
    drawerRef.value?.focus()
    window.addEventListener('keydown', handleKeydown)
  }
  else {
    window.removeEventListener('keydown', handleKeydown)
    lastFocused?.focus()
  }
})

onBeforeUnmount(() => {
  if (!import.meta.client) return
  window.removeEventListener('keydown', handleKeydown)
  document.body.classList.remove('is-locked')
})

function removeLine(key: string) {
  cart.removeItem(key)
  ui.notify('toast.removedFromCart', 'info')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="cart.isDrawerOpen" class="drawer-overlay" @click="close" />
    </Transition>

    <Transition name="drawer">
      <aside
        v-if="cart.isDrawerOpen"
        ref="drawerRef"
        class="drawer"
        role="dialog"
        aria-modal="true"
        :aria-label="$t('cart.drawerTitle')"
        tabindex="-1"
      >
        <header class="drawer__header">
          <div>
            <h2 class="drawer__title">
              {{ $t('cart.drawerTitle') }}
            </h2>
            <p class="body-sm text-muted">
              {{ $t('cart.itemCount', { count: cart.count }) }}
            </p>
          </div>
          <button type="button" class="drawer__close" :aria-label="$t('common.close')" @click="close">
            <BaseIcon name="close" />
          </button>
        </header>

        <div class="drawer__body">
          <template v-if="!cart.isEmpty">
            <article
              v-for="line in cart.lines"
              :key="line.key"
              class="cart-line"
              :class="`pkg-theme--${line.packageSlug}`"
            >
              <div class="cart-line__media">
                <img
                  :src="line.laundryPackage.image"
                  :alt="packageText(line.laundryPackage).name"
                  width="900"
                  height="1125"
                  loading="lazy"
                >
              </div>

              <div class="cart-line__body">
                <h3 class="cart-line__name">
                  {{ packageText(line.laundryPackage).name }}
                </h3>

                <p class="cart-line__meta">
                  <span v-if="line.fragrance">{{ fragranceText(line.fragrance).name }}</span>
                  <span>{{ line.quantity }} {{ unitShort(line.laundryPackage.unit) }}</span>
                </p>

                <p v-if="line.addOns.length" class="cart-line__addons">
                  <span v-for="addOn in line.addOns" :key="addOn.id" class="badge badge--soft">
                    {{ addOnText(addOn).name }}
                  </span>
                </p>

                <div class="cart-line__footer">
                  <BaseQuantity
                    :model-value="line.quantity"
                    :min="line.laundryPackage.minOrder"
                    :max="200"
                    :unit="unitShort(line.laundryPackage.unit)"
                    @update:model-value="cart.setQuantity(line.key, $event)"
                  />
                  <span class="cart-line__price">{{ price(line.subtotal) }}</span>
                </div>

                <button
                  type="button"
                  class="cart-line__remove"
                  :aria-label="$t('cart.removeItem')"
                  @click="removeLine(line.key)"
                >
                  {{ $t('common.remove') }}
                </button>
              </div>
            </article>
          </template>

          <div v-else class="empty-state">
            <BaseIcon name="cart" class="empty-state__icon" :size="56" />
            <h3 class="empty-state__title">
              {{ $t('cart.emptyTitle') }}
            </h3>
            <p class="empty-state__text">
              {{ $t('cart.emptyText') }}
            </p>
            <BaseButton variant="primary" to="/services" @click="close">
              {{ $t('common.seeAllPackages') }}
            </BaseButton>
          </div>
        </div>

        <footer v-if="!cart.isEmpty" class="drawer__footer">
          <p v-if="remainingForFreeDelivery > 0" class="alert alert--info">
            <BaseIcon name="truck" class="alert__icon" />
            {{ $t('cart.freeDeliveryHint', { amount: freeDeliveryHint }) }}
          </p>
          <p v-else class="alert alert--info">
            <BaseIcon name="checkCircle" class="alert__icon" />
            {{ $t('cart.freeDeliveryReached') }}
          </p>

          <div class="summary">
            <div class="summary__row summary__row--total">
              <span>{{ $t('cart.subtotal') }}</span>
              <span class="summary__value">{{ price(cart.itemsTotal) }}</span>
            </div>
          </div>

          <BaseButton variant="primary" block icon-right="arrowRight" :to="'/cart'" @click="close">
            {{ $t('nav.cart') }}
          </BaseButton>
          <NuxtLink :to="localePath('/checkout')" class="link-underline" @click="close">
            {{ $t('common.checkout') }}
          </NuxtLink>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>
