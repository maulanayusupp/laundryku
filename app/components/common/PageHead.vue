<script setup lang="ts">
/**
 * Blok kepala halaman berlatar gelap, dipakai semua halaman selain beranda.
 * Menyediakan slot `aside` untuk aksi tambahan dan slot bawaan untuk breadcrumb.
 */
withDefaults(defineProps<{
  eyebrow?: string
  title: string
  text?: string
}>(), {
  eyebrow: undefined,
  text: undefined,
})
</script>

<template>
  <section class="page-head theme-dark">
    <span class="page-head__glow" aria-hidden="true" />
    <span class="noise-overlay" aria-hidden="true" />

    <div class="page-head__inner">
      <slot name="breadcrumb" />

      <p v-if="eyebrow" class="eyebrow">
        {{ eyebrow }}
      </p>

      <h1 class="page-head__title">
        {{ title }}
      </h1>

      <p v-if="text" class="page-head__text">
        {{ text }}
      </p>

      <slot />
    </div>
  </section>
</template>
