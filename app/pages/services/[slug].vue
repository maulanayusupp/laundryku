<script setup lang="ts">
import { ADD_ONS, FRAGRANCES } from '#shared/catalog'
import { calculatePerOrderAddOns, calculateUnitPrice } from '#shared/utils/pricing'
import { catalogService } from '~/services/catalog.service'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'

/** Halaman detail satu paket. */
const route = useRoute()
const config = useRuntimeConfig()
const cart = useCartStore()
const ui = useUiStore()
const { t, locale } = useI18n()
const {
  packageText,
  packageCare,
  categoryLabel,
  badgeLabel,
  turnaroundLabel,
  price,
  unitShort,
  unitLabel,
  fragranceText,
  addOnText,
} = useCatalogContent()

const slug = computed(() => String(route.params.slug))
const laundryPackage = computed(() => catalogService.getPackage(slug.value))

// Slug tak dikenal harus menghasilkan 404 sungguhan, bukan halaman kosong.
if (!laundryPackage.value) {
  throw createError({ statusCode: 404, statusMessage: 'Package not found', fatal: true })
}

const item = computed(() => laundryPackage.value!)
const text = computed(() => packageText(item.value))
const care = computed(() => packageCare(item.value))

const quantity = ref(item.value.minOrder)
const fragranceId = ref(item.value.defaultFragranceId)
const selectedAddOns = ref<string[]>([])

// Reset pilihan bila pengguna berpindah ke paket lain lewat blok "paket terkait".
watch(item, (next) => {
  quantity.value = next.minOrder
  fragranceId.value = next.defaultFragranceId
  selectedAddOns.value = []
})

const unitPrice = computed(() => calculateUnitPrice(item.value.price, selectedAddOns.value))
const estimatedTotal = computed(() =>
  unitPrice.value * quantity.value + calculatePerOrderAddOns(selectedAddOns.value))

const related = computed(() => catalogService.getRelated(slug.value, 3))

const siteUrl = (config.public.siteUrl as string).replace(/\/$/, '')

useSeo(() => ({
  title: text.value.name,
  description: `${text.value.tagline} ${t('product.seo.descriptionSuffix')}`,
  // Kartu OG khusus per paket (JPEG 1200x630). Ilustrasi paket berformat SVG
  // dan tidak bisa dipakai sebagai og:image.
  image: `/images/og/${item.value.slug}.jpg`,
  type: 'product',
}))

useJsonLd(() => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  'name': text.value.name,
  'description': text.value.description,
  // Google tidak menerima SVG untuk gambar produk, jadi dipakai kartu JPEG.
  'image': `${siteUrl}/images/og/${item.value.slug}.jpg`,
  'brand': { '@type': 'Brand', 'name': 'LaundryKu' },
  'category': categoryLabel(item.value),
  'offers': {
    '@type': 'Offer',
    'price': item.value.price,
    'priceCurrency': 'IDR',
    'availability': 'https://schema.org/InStock',
    'url': `${siteUrl}${route.path}`,
    'priceValidUntil': `${new Date().getFullYear() + 1}-12-31`,
  },
}))

function toggleAddOn(id: string) {
  selectedAddOns.value = selectedAddOns.value.includes(id)
    ? selectedAddOns.value.filter(current => current !== id)
    : [...selectedAddOns.value, id]
}

function addToCart() {
  const added = cart.addItem({
    packageSlug: item.value.slug,
    quantity: quantity.value,
    fragranceId: fragranceId.value,
    addOnIds: selectedAddOns.value,
  })

  if (added) {
    ui.notify('toast.addedToCart', 'success', { name: text.value.name })
    cart.openDrawer()
  }
}

const breadcrumb = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.services'), to: '/services' },
  { label: text.value.name },
])

// `locale` dibaca agar gambar alt & konten ikut diperbarui saat bahasa berganti.
const imageAlt = computed(() => `${text.value.name} — ${locale.value.toUpperCase()}`)
</script>

<template>
  <div>
    <PageHead
      :eyebrow="categoryLabel(item)"
      :title="text.name"
      :text="text.tagline"
    >
      <template #breadcrumb>
        <AppBreadcrumb :items="breadcrumb" />
      </template>
    </PageHead>

    <section class="product">
      <div class="container">
        <div class="product__layout" :class="`pkg-theme--${item.slug}`">
          <figure class="product__gallery">
            <img
              class="product__image"
              :src="item.image"
              :alt="imageAlt"
              width="900"
              height="1125"
              loading="eager"
              decoding="async"
            >

            <div v-if="item.badge" class="product__gallery-badges">
              <span class="badge" :class="`badge--${item.badge}`">{{ badgeLabel(item) }}</span>
            </div>

            <figcaption class="product__gallery-caption">
              <p class="eyebrow">
                {{ t('product.idealFor') }}
              </p>
              <p>{{ text.ideal }}</p>
            </figcaption>
          </figure>

          <div class="product__panel">
            <h2 class="product__title">
              {{ text.name }}
            </h2>

            <p class="product__price">
              <span class="product__price-value">{{ price(item.price) }}</span>
              <span class="product__price-unit">/ {{ unitLabel(item.unit) }}</span>
            </p>

            <p class="lede">
              {{ text.description }}
            </p>

            <div class="product__meta">
              <div class="product__meta-item">
                <span class="product__meta-label">{{ t('product.turnaroundLabel') }}</span>
                <span class="product__meta-value">{{ turnaroundLabel(item.turnaroundHours) }}</span>
              </div>
              <div class="product__meta-item">
                <span class="product__meta-label">{{ t('product.minOrderLabel') }}</span>
                <span class="product__meta-value">
                  {{ item.minOrder }} {{ unitShort(item.unit) }}
                </span>
              </div>
              <div class="product__meta-item">
                <span class="product__meta-label">{{ t('product.categoryLabel') }}</span>
                <span class="product__meta-value">{{ categoryLabel(item) }}</span>
              </div>
            </div>

            <div class="stack">
              <h3 class="heading-3">
                {{ t('product.howWeHandle') }}
              </h3>
              <ul class="product__care">
                <li v-for="(point, index) in care" :key="index" class="product__care-item">
                  <BaseIcon name="check" />
                  <span>{{ point }}</span>
                </li>
              </ul>
            </div>

            <fieldset class="fieldset">
              <legend class="fieldset__legend">
                {{ t('product.fragranceLabel') }}
              </legend>
              <div class="cluster">
                <label
                  v-for="fragrance in FRAGRANCES"
                  :key="fragrance.id"
                  class="chip"
                  :class="[`scent-theme--${fragrance.id}`, { 'is-active': fragranceId === fragrance.id }]"
                >
                  <input
                    v-model="fragranceId"
                    class="sr-only"
                    type="radio"
                    name="fragrance"
                    :value="fragrance.id"
                  >
                  <span class="chip__dot" aria-hidden="true" />
                  {{ fragranceText(fragrance).name }}
                </label>
              </div>
              <p class="field__hint">
                {{ fragranceText(FRAGRANCES.find(f => f.id === fragranceId) ?? FRAGRANCES[0]!).note }}
              </p>
            </fieldset>

            <fieldset class="fieldset">
              <legend class="fieldset__legend">
                {{ t('catalog.addOns.title') }}
              </legend>
              <p class="field__hint">
                {{ t('catalog.addOns.subtitle') }}
              </p>
              <div class="product__addons">
                <label
                  v-for="addOn in ADD_ONS"
                  :key="addOn.id"
                  class="option-card"
                >
                  <input
                    class="checkbox__input"
                    type="checkbox"
                    :checked="selectedAddOns.includes(addOn.id)"
                    @change="toggleAddOn(addOn.id)"
                  >
                  <span class="option-card__body">
                    <span class="option-card__title">
                      {{ addOnText(addOn).name }}
                      <span class="option-card__price">+ {{ addOnText(addOn).price }}</span>
                    </span>
                    <span class="option-card__description">{{ addOnText(addOn).description }}</span>
                  </span>
                </label>
              </div>
            </fieldset>

            <div class="product__actions">
              <BaseQuantity
                v-model="quantity"
                :min="item.minOrder"
                :max="200"
                :unit="unitShort(item.unit)"
              />

              <div class="product__total">
                <span class="product__total-label">{{ t('product.totalLabel') }}</span>
                <span class="product__total-value">{{ price(estimatedTotal) }}</span>
              </div>

              <BaseButton variant="primary" size="lg" icon-left="cart" @click="addToCart">
                {{ t('common.addToCart') }}
              </BaseButton>
            </div>

            <p class="alert alert--info">
              <BaseIcon name="info" class="alert__icon" />
              {{ t('product.priceNote') }}
            </p>
          </div>
        </div>

        <section v-if="related.length" class="product__related">
          <SectionHead :title="t('product.relatedTitle')" />
          <div class="product__related-grid">
            <PackageCard
              v-for="relatedItem in related"
              :key="relatedItem.slug"
              :laundry-package="relatedItem"
            />
          </div>
        </section>
      </div>
    </section>
  </div>
</template>
