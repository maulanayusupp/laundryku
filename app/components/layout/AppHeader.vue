<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'

/**
 * Header aplikasi.
 *
 * Latar header menyesuaikan halaman: halaman dengan hero gelap memakai varian
 * transparan-di-atas-gelap, sisanya varian terang. Setelah digulir, header
 * selalu memadat menjadi gelap agar teksnya tetap terbaca.
 */
const props = withDefaults(defineProps<{
  /** Halaman ini punya bagian atas berlatar gelap. */
  onDark?: boolean
}>(), {
  onDark: true,
})

const cart = useCartStore()
const ui = useUiStore()
const { mainNav } = useNavigation()
const localePath = useLocalePath()
const { t } = useI18n()

const isStuck = ref(false)

function handleScroll() {
  isStuck.value = window.scrollY > 24
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})

// Tutup menu mobile setiap kali rute berubah.
const route = useRoute()
watch(() => route.fullPath, () => ui.closeMobileNav())

// Kunci scroll latar saat menu mobile terbuka.
watch(() => ui.isMobileNavOpen, (open) => {
  if (import.meta.client) {
    document.body.classList.toggle('is-locked', open)
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) document.body.classList.remove('is-locked')
})

const headerClasses = computed(() => [
  'site-header',
  props.onDark ? 'site-header--on-dark' : 'site-header--on-light',
  {
    'is-stuck': isStuck.value,
    'is-light': !props.onDark,
  },
])
</script>

<template>
  <header :class="headerClasses">
    <div class="site-header__inner">
      <AppLogo />

      <nav class="site-header__nav" :aria-label="$t('nav.menu')">
        <NuxtLink
          v-for="item in mainNav"
          :key="item.to"
          :to="item.path"
          class="nav-link"
        >
          {{ $t(item.labelKey) }}
        </NuxtLink>
      </nav>

      <div class="site-header__actions">
        <LanguageSwitcher />

        <button
          type="button"
          class="cart-button"
          :aria-label="$t('nav.cart')"
          @click="cart.openDrawer()"
        >
          <BaseIcon name="cart" />
          <span class="cart-button__label">{{ $t('nav.cart') }}</span>
          <span v-if="cart.count > 0" class="cart-button__count">{{ cart.count }}</span>
        </button>

        <button
          type="button"
          class="nav-toggle"
          :class="{ 'is-open': ui.isMobileNavOpen }"
          :aria-expanded="ui.isMobileNavOpen"
          aria-controls="mobile-nav"
          :aria-label="ui.isMobileNavOpen ? t('nav.closeMenu') : t('nav.openMenu')"
          @click="ui.toggleMobileNav()"
        >
          <span class="nav-toggle__bars" aria-hidden="true">
            <span class="nav-toggle__bar" />
            <span class="nav-toggle__bar" />
            <span class="nav-toggle__bar" />
          </span>
        </button>
      </div>
    </div>

    <Transition name="fade">
      <nav
        v-if="ui.isMobileNavOpen"
        id="mobile-nav"
        class="mobile-nav"
        :aria-label="$t('nav.menu')"
      >
        <ul class="mobile-nav__list">
          <li v-for="(item, index) in mainNav" :key="item.to">
            <NuxtLink :to="item.path" class="mobile-nav__link">
              <span class="mobile-nav__index">{{ String(index + 1).padStart(2, '0') }}</span>
              <span>{{ $t(item.labelKey) }}</span>
            </NuxtLink>
          </li>
        </ul>

        <div class="mobile-nav__footer">
          <BaseButton :to="'/services'" variant="primary" block icon-right="arrowRight">
            {{ $t('common.orderNow') }}
          </BaseButton>
          <NuxtLink :to="localePath('/cart')" class="link-underline">
            {{ $t('nav.cart') }} ({{ cart.count }})
          </NuxtLink>
        </div>
      </nav>
    </Transition>
  </header>
</template>
