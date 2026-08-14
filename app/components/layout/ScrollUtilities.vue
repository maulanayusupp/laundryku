<script setup lang="ts">
/**
 * Dua utilitas gulir dalam satu komponen: indikator progres baca di puncak
 * halaman dan tombol kembali ke atas.
 *
 * Progres ditulis ke CSS custom property `--scroll-progress` pada elemen
 * indikator (satu-satunya cara yang diizinkan untuk nilai dinamis; lihat
 * CLAUDE.md → aturan styling).
 */
const progressRef = ref<HTMLElement | null>(null)
const showBackToTop = ref(false)

function updateProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight
  const ratio = scrollable > 0 ? window.scrollY / scrollable : 0

  progressRef.value?.style.setProperty('--scroll-progress', String(Math.min(1, Math.max(0, ratio))))
  showBackToTop.value = window.scrollY > window.innerHeight * 0.8
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  updateProgress()
  window.addEventListener('scroll', updateProgress, { passive: true })
  window.addEventListener('resize', updateProgress, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateProgress)
  window.removeEventListener('resize', updateProgress)
})
</script>

<template>
  <div>
    <div ref="progressRef" class="scroll-progress" aria-hidden="true" />

    <Transition name="fade">
      <button
        v-if="showBackToTop"
        type="button"
        class="back-to-top"
        :aria-label="$t('common.backToTop')"
        @click="scrollToTop"
      >
        <BaseIcon name="arrowUp" />
      </button>
    </Transition>
  </div>
</template>
