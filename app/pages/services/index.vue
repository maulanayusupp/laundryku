<script setup lang="ts">
import type { PackageCategory } from '#shared/types'
import { PACKAGES, PACKAGE_CATEGORIES } from '#shared/catalog'
import { catalogService, type PackageSortKey } from '~/services/catalog.service'

/**
 * Katalog paket.
 *
 * Filter, pencarian, dan urutan disimpan di query string supaya hasil filter
 * bisa dibagikan lewat tautan dan tetap utuh saat tombol back ditekan.
 */
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { searchIndex } = useCatalogContent()

useSeo(() => ({
  title: t('services.seo.title'),
  description: t('services.seo.description'),
  type: 'website',
}))

const SORT_KEYS: PackageSortKey[] = ['recommended', 'price-asc', 'price-desc', 'fastest']

function readQuery(key: string, fallback: string): string {
  const value = route.query[key]
  return typeof value === 'string' && value ? value : fallback
}

const category = ref<PackageCategory | 'all'>(readQuery('category', 'all') as PackageCategory | 'all')
const sort = ref<PackageSortKey>(readQuery('sort', 'recommended') as PackageSortKey)
const keyword = ref(readQuery('q', ''))

// Simpan state filter ke URL tanpa menambah entri riwayat baru.
watch([category, sort, keyword], () => {
  router.replace({
    query: {
      ...(category.value !== 'all' ? { category: category.value } : {}),
      ...(sort.value !== 'recommended' ? { sort: sort.value } : {}),
      ...(keyword.value ? { q: keyword.value } : {}),
    },
  })
})

const index = computed(() => searchIndex(PACKAGES))

const results = computed(() =>
  catalogService.listPackages({
    category: category.value,
    sort: sort.value,
    keyword: keyword.value,
    searchIndex: index.value,
  }))

const activeCategoryDescription = computed(() =>
  t(`catalog.categories.${category.value}.description`))

function resetFilters() {
  category.value = 'all'
  sort.value = 'recommended'
  keyword.value = ''
}

const breadcrumb = computed(() => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.services') },
])
</script>

<template>
  <div>
    <PageHead
      :eyebrow="t('services.head.eyebrow')"
      :title="t('services.head.title')"
      :text="t('services.head.text')"
    >
      <template #breadcrumb>
        <AppBreadcrumb :items="breadcrumb" />
      </template>
    </PageHead>

    <section class="catalog">
      <div class="container">
        <div class="catalog__toolbar">
          <div class="catalog__filters" role="group" :aria-label="t('catalog.filters.sortLabel')">
            <button
              type="button"
              class="chip"
              :class="{ 'is-active': category === 'all' }"
              :aria-pressed="category === 'all'"
              @click="category = 'all'"
            >
              {{ t('catalog.categories.all.name') }}
            </button>
            <button
              v-for="item in PACKAGE_CATEGORIES"
              :key="item"
              type="button"
              class="chip"
              :class="{ 'is-active': category === item }"
              :aria-pressed="category === item"
              @click="category = item"
            >
              {{ t(`catalog.categories.${item}.name`) }}
            </button>
          </div>

          <p class="body-sm text-muted">
            {{ activeCategoryDescription }}
          </p>

          <div class="catalog__utility">
            <div class="catalog__search">
              <BaseIcon name="search" />
              <label class="sr-only" for="catalog-search">{{ t('common.search') }}</label>
              <input
                id="catalog-search"
                v-model="keyword"
                class="input"
                type="search"
                :placeholder="t('catalog.filters.searchPlaceholder')"
              >
            </div>

            <div class="catalog__sort">
              <label for="catalog-sort">{{ t('catalog.filters.sortLabel') }}</label>
              <select id="catalog-sort" v-model="sort" class="select">
                <option v-for="key in SORT_KEYS" :key="key" :value="key">
                  {{ t(`catalog.filters.sort.${key}`) }}
                </option>
              </select>
            </div>
          </div>

          <p class="catalog__count" role="status" aria-live="polite">
            {{ t('catalog.filters.resultCount', { count: results.length, total: PACKAGES.length }) }}
          </p>
        </div>

        <div v-if="results.length" class="catalog__grid">
          <div
            v-for="(item, position) in results"
            :key="item.slug"
            v-reveal="{ delay: (position % 3) * 80 }"
          >
            <PackageCard :laundry-package="item" :eager="position < 3" />
          </div>
        </div>

        <div v-else class="empty-state">
          <BaseIcon name="search" class="empty-state__icon" :size="56" />
          <h2 class="empty-state__title">
            {{ t('catalog.filters.emptyTitle') }}
          </h2>
          <p class="empty-state__text">
            {{ t('catalog.filters.emptyText') }}
          </p>
          <BaseButton variant="outline" @click="resetFilters">
            {{ t('catalog.filters.reset') }}
          </BaseButton>
        </div>
      </div>
    </section>

    <CtaBand />
  </div>
</template>
