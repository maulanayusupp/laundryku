<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { IconName } from '~/utils/icons'

/**
 * BaseButton — satu komponen untuk tombol dan tautan bergaya tombol.
 *
 * Merender <NuxtLink> bila `to` diisi, <a> bila `href` diisi, dan <button>
 * untuk sisanya. Semua styling berasal dari `components/_button.scss`.
 */
const props = withDefaults(defineProps<{
  variant?: 'primary' | 'mint' | 'ink' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  /** Gunakan di atas latar gelap (mengubah warna border & teks). */
  onDark?: boolean
  block?: boolean
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  /** Tujuan internal — otomatis dilokalkan mengikuti bahasa aktif. */
  to?: RouteLocationRaw
  /** Tujuan eksternal. */
  href?: string
  iconLeft?: IconName
  iconRight?: IconName
}>(), {
  variant: 'primary',
  size: 'md',
  onDark: false,
  block: false,
  loading: false,
  disabled: false,
  type: 'button',
  to: undefined,
  href: undefined,
  iconLeft: undefined,
  iconRight: undefined,
})

const localePath = useLocalePath()

const classes = computed(() => [
  'btn',
  `btn--${props.variant}`,
  {
    'btn--sm': props.size === 'sm',
    'btn--lg': props.size === 'lg',
    'btn--block': props.block,
    'btn--on-dark': props.onDark,
  },
])

const isInteractiveBlocked = computed(() => props.disabled || props.loading)
</script>

<template>
  <NuxtLink v-if="to" :to="localePath(to)" :class="classes" :aria-disabled="isInteractiveBlocked || undefined">
    <span class="btn__label">
      <BaseIcon v-if="iconLeft" :name="iconLeft" :size="17" />
      <slot />
      <BaseIcon v-if="iconRight" :name="iconRight" :size="17" />
    </span>
  </NuxtLink>

  <a
    v-else-if="href"
    :href="href"
    :class="classes"
    rel="noopener noreferrer"
  >
    <span class="btn__label">
      <BaseIcon v-if="iconLeft" :name="iconLeft" :size="17" />
      <slot />
      <BaseIcon v-if="iconRight" :name="iconRight" :size="17" />
    </span>
  </a>

  <button
    v-else
    :type="type"
    :class="classes"
    :disabled="isInteractiveBlocked"
  >
    <span class="btn__label">
      <span v-if="loading" class="btn__spinner" aria-hidden="true" />
      <BaseIcon v-else-if="iconLeft" :name="iconLeft" :size="17" />
      <slot />
      <BaseIcon v-if="iconRight && !loading" :name="iconRight" :size="17" />
    </span>
  </button>
</template>
