<script setup lang="ts">
import type { LaundryPackage } from '#shared/types'
import { findFragranceById } from '#shared/catalog'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'

/**
 * Kartu paket pada katalog dan beranda.
 * Menampilkan ilustrasi, nama, tagline, estimasi waktu, harga, dan tombol
 * tambah cepat ke keranjang dengan aroma bawaan paket.
 */
const props = withDefaults(defineProps<{
  laundryPackage: LaundryPackage
  /** Prioritaskan pemuatan gambar (kartu pertama yang terlihat). */
  eager?: boolean
}>(), {
  eager: false,
})

const cart = useCartStore()
const ui = useUiStore()
const localePath = useLocalePath()
const { packageText, categoryLabel, badgeLabel, turnaroundLabel, price, unitShort, fragranceText } = useCatalogContent()

const text = computed(() => packageText(props.laundryPackage))
const detailPath = computed(() => localePath(`/services/${props.laundryPackage.slug}`))

const defaultFragrance = computed(() => {
  const fragrance = findFragranceById(props.laundryPackage.defaultFragranceId)
  return fragrance ? fragranceText(fragrance).name : ''
})

function addToCart() {
  const added = cart.addItem({ packageSlug: props.laundryPackage.slug })
  if (added) {
    ui.notify('toast.addedToCart', 'success', { name: text.value.name })
    cart.openDrawer()
  }
}
</script>

<template>
  <article class="package-card" :class="`pkg-theme--${laundryPackage.slug}`">
    <div class="package-card__media">
      <img
        class="package-card__image"
        :src="laundryPackage.image"
        :alt="text.name"
        width="900"
        height="1125"
        :loading="eager ? 'eager' : 'lazy'"
        decoding="async"
      >
      <span class="package-card__scrim" aria-hidden="true" />

      <div v-if="laundryPackage.badge" class="package-card__badges">
        <span class="badge" :class="`badge--${laundryPackage.badge}`">
          {{ badgeLabel(laundryPackage) }}
        </span>
      </div>

      <span class="package-card__category">{{ categoryLabel(laundryPackage) }}</span>

      <div class="package-card__overlay">
        <div>
          <h3 class="package-card__name">
            <NuxtLink :to="detailPath">{{ text.name }}</NuxtLink>
          </h3>
          <p v-if="defaultFragrance" class="package-card__fragrance">
            <BaseIcon name="droplet" :size="13" />
            {{ defaultFragrance }}
          </p>
        </div>
      </div>
    </div>

    <div class="package-card__body">
      <p class="package-card__tagline">
        {{ text.tagline }}
      </p>

      <div class="package-card__meta">
        <span class="meta-pill">
          <BaseIcon name="clock" />
          {{ turnaroundLabel(laundryPackage.turnaroundHours) }}
        </span>
        <span class="meta-pill">
          <BaseIcon name="scale" />
          {{ $t('catalog.minOrder', { count: laundryPackage.minOrder, unit: unitShort(laundryPackage.unit) }) }}
        </span>
      </div>

      <div class="package-card__footer">
        <p class="package-card__price">
          <span class="package-card__price-value">{{ price(laundryPackage.price) }}</span>
          <span class="package-card__price-unit">/ {{ unitShort(laundryPackage.unit) }}</span>
        </p>

        <div class="package-card__quick cluster">
          <BaseButton variant="outline" size="sm" :to="`/services/${laundryPackage.slug}`">
            {{ $t('common.viewDetail') }}
          </BaseButton>
          <BaseButton variant="ink" size="sm" icon-left="cart" @click="addToCart">
            <span class="sr-only">{{ $t('common.addToCart') }}</span>
          </BaseButton>
        </div>
      </div>
    </div>
  </article>
</template>
