<script setup lang="ts">
/**
 * Pemilih bahasa ID / EN.
 *
 * Memakai `switchLocalePath()` sehingga pengguna tetap berada di halaman yang
 * sama saat berganti bahasa, dan URL alternatif tetap dapat di-crawl mesin
 * pencari (bukan pergantian sisi-client saja).
 */
const { locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const options = computed(() =>
  (locales.value as Array<{ code: string; name: string }>).map(item => ({
    code: item.code,
    name: item.name,
    label: item.code.toUpperCase(),
    path: switchLocalePath(item.code),
  })))
</script>

<template>
  <div class="lang-switch" role="group" :aria-label="$t('nav.language')">
    <NuxtLink
      v-for="option in options"
      :key="option.code"
      :to="option.path"
      class="lang-switch__option"
      :class="{ 'is-active': option.code === locale }"
      :aria-current="option.code === locale ? 'true' : undefined"
      :title="option.name"
    >
      <span class="lang-switch__text">{{ option.label }}</span>
    </NuxtLink>
  </div>
</template>
