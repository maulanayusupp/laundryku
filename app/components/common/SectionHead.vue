<script setup lang="ts">
/** Kepala section: eyebrow, judul, dan teks pengantar opsional. */
withDefaults(defineProps<{
  eyebrow?: string
  title: string
  text?: string
  /** Rata tengah, atau bertata letak dua kolom (judul kiri, aksi kanan). */
  align?: 'start' | 'center' | 'split'
  /** Judul dirender sebagai h1 pada halaman yang membutuhkannya. */
  as?: 'h1' | 'h2'
}>(), {
  eyebrow: undefined,
  text: undefined,
  align: 'start',
  as: 'h2',
})
</script>

<template>
  <header
    class="section-head"
    :class="{
      'section-head--center': align === 'center',
      'section-head--split': align === 'split',
    }"
  >
    <div class="stack">
      <p v-if="eyebrow" class="eyebrow">
        {{ eyebrow }}
      </p>
      <component :is="as" class="section-head__title">
        {{ title }}
      </component>
    </div>

    <p v-if="text" class="section-head__text">
      {{ text }}
    </p>

    <slot />
  </header>
</template>
