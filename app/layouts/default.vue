<script setup lang="ts">
/**
 * Layout utama.
 *
 * `pageMeta.headerOnDark` menentukan varian header: halaman dengan bagian atas
 * berlatar gelap memakai header transparan, sisanya header terang.
 * Nilainya diambil dari `definePageMeta({ headerOnDark: false })` di tiap page.
 */
const route = useRoute()

const headerOnDark = computed(() => route.meta.headerOnDark !== false)
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#main-content">{{ $t('nav.skipToContent') }}</a>

    <AppHeader :on-dark="headerOnDark" />

    <main id="main-content">
      <slot />
    </main>

    <AppFooter />

    <CartDrawer />
    <ToastStack />
    <ScrollUtilities />
  </div>
</template>
