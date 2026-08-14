<script setup lang="ts">
/**
 * BaseIcon — satu komponen untuk seluruh ikon.
 *
 * Ikon disimpan sebagai kumpulan path SVG di `app/utils/icons.ts` supaya tidak
 * ada file SVG berserakan dan ukuran bundle tetap kecil. Menambah ikon baru
 * cukup dengan menambah satu entri pada peta tersebut.
 *
 * Ikon bersifat dekoratif secara bawaan (`aria-hidden`). Berikan prop `label`
 * bila ikon berdiri sendiri dan memuat makna.
 */
import { ICONS, type IconName } from '~/utils/icons'

const props = withDefaults(defineProps<{
  name: IconName
  /** Ukuran dalam piksel; mengikuti font-size induk bila tidak diisi. */
  size?: number
  /** Label aksesibilitas. Bila diisi, ikon dianggap bermakna. */
  label?: string
}>(), {
  size: undefined,
  label: undefined,
})

const markup = computed(() => ICONS[props.name] ?? '')
</script>

<template>
  <!--
    eslint-disable vue/no-v-html
    `markup` selalu berasal dari konstanta internal ICONS (app/utils/icons.ts),
    tidak pernah dari input pengguna, sehingga tidak ada permukaan XSS di sini.
  -->
  <svg
    class="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    :width="size"
    :height="size"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
    v-html="markup"
  />
</template>
