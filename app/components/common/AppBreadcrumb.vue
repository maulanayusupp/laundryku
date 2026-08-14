<script setup lang="ts">
/**
 * Breadcrumb navigasi.
 * Menyertakan JSON-LD BreadcrumbList agar jalur halaman ikut terbaca
 * mesin pencari.
 */
export interface Crumb {
  label: string
  /** Path tanpa awalan bahasa; item terakhir biasanya tanpa `to`. */
  to?: string
}

const props = defineProps<{
  items: Crumb[]
}>()

const localePath = useLocalePath()
const config = useRuntimeConfig()
const siteUrl = (config.public.siteUrl as string).replace(/\/$/, '')

const resolved = computed(() =>
  props.items.map(item => ({
    ...item,
    path: item.to ? localePath(item.to) : undefined,
  })))

useJsonLd(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  'itemListElement': resolved.value.map((item, index) => ({
    '@type': 'ListItem',
    'position': index + 1,
    'name': item.label,
    ...(item.path ? { item: `${siteUrl}${item.path}` } : {}),
  })),
}))
</script>

<template>
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <template v-for="(item, index) in resolved" :key="item.label">
      <NuxtLink v-if="item.path" :to="item.path" class="breadcrumb__link">
        {{ item.label }}
      </NuxtLink>
      <span v-else class="breadcrumb__current" aria-current="page">{{ item.label }}</span>
      <span v-if="index < resolved.length - 1" class="breadcrumb__separator" aria-hidden="true">/</span>
    </template>
  </nav>
</template>
