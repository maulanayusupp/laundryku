<script setup lang="ts">
/**
 * "Yang kami janjikan, dan yang belum bisa kami janjikan".
 *
 * Blok ini sengaja memuat batasan layanan, bukan hanya kelebihan — mengikuti
 * aturan konten proyek: tidak melebih-lebihkan klaim.
 */
const { t } = useI18n()

const ICONS = ['users', 'wallet', 'shirt', 'clock', 'droplet'] as const
const ITEM_KEYS = ['0', '1', '2', '3', '4'] as const
</script>

<template>
  <section class="promise theme-dark">
    <div class="container">
      <SectionHead
        :eyebrow="t('home.promise.eyebrow')"
        :title="t('home.promise.title')"
        :text="t('home.promise.text')"
        align="split"
      />

      <div class="bento">
        <article
          v-for="(key, index) in ITEM_KEYS"
          :key="key"
          v-reveal="{ delay: index * 80 }"
          class="bento__item"
          :class="{ 'bento__item--tall': index === 0, 'bento__item--wide': index === 4 }"
        >
          <span class="bento__glow" aria-hidden="true" />
          <div class="stack">
            <span class="bento__index">{{ String(index + 1).padStart(2, '0') }}</span>
            <BaseIcon :name="ICONS[index]" :size="26" />
          </div>
          <div class="stack">
            <h3 class="bento__title">
              {{ t(`home.promise.items.${key}.title`) }}
            </h3>
            <p class="bento__text">
              {{ t(`home.promise.items.${key}.text`) }}
            </p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
