<script setup lang="ts">
/**
 * Pita berjalan berisi janji layanan.
 * Isi digandakan dua kali agar animasi translate -50% terlihat menyambung.
 * Animasi berhenti saat kursor berada di atasnya (lihat `_misc.scss`).
 */
const { tm, rt } = useI18n()

const items = computed(() => {
  const raw = tm('home.marquee.items') as Record<string, unknown>
  return Object.values(raw).map(value => rt(value as string))
})
</script>

<template>
  <div class="marquee" aria-hidden="true">
    <div class="marquee__track">
      <div v-for="group in 2" :key="group" class="marquee__group">
        <span v-for="(item, index) in items" :key="`${group}-${index}`" class="marquee__item">
          <span class="marquee__star">✦</span>
          {{ item }}
        </span>
      </div>
    </div>
  </div>
</template>
