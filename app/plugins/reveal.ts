/**
 * Directive `v-reveal` — animasi masuk saat elemen tergulir ke viewport.
 *
 * Dipakai lewat directive (bukan komponen pembungkus) agar tidak menambah
 * elemen DOM ekstra dan bisa dipasang di elemen apa pun.
 *
 * Penggunaan:
 *   <div v-reveal>…</div>
 *   <div v-reveal="{ delay: 120 }">…</div>
 *
 * Plugin ini sengaja universal (bukan `.client.ts`): Vue memerlukan directive
 * yang sama terdaftar saat render server, jika tidak render akan gagal.
 * Perilaku SSR-nya kosong — kelas animasi baru dipasang di `mounted`, yang
 * hanya berjalan di browser.
 *
 * Menghormati `prefers-reduced-motion`: bila pengguna meminta animasi minimal,
 * elemen langsung ditampilkan tanpa transisi.
 */
interface RevealOptions {
  /** Jeda animasi dalam milidetik. */
  delay?: number
  /** Ambang batas visibilitas 0–1 sebelum animasi dijalankan. */
  threshold?: number
  /** Ulangi animasi setiap kali elemen keluar-masuk viewport. */
  once?: boolean
}

const REVEAL_CLASS = 'is-revealed'
const PENDING_CLASS = 'reveal-pending'

const revealObservers = new WeakMap<HTMLElement, IntersectionObserver>()

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive<HTMLElement, RevealOptions | undefined>('reveal', {
    // Tidak ada atribut tambahan yang perlu dirender di server.
    getSSRProps: () => ({}),

    mounted(el, binding) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.classList.add(REVEAL_CLASS)
        return
      }

      const { delay = 0, threshold = 0.15, once = true } = binding.value ?? {}
      el.classList.add(PENDING_CLASS)
      el.style.setProperty('--reveal-delay', `${delay}ms`)

      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add(REVEAL_CLASS)
            if (once) observer.unobserve(el)
          }
          else if (!once) {
            el.classList.remove(REVEAL_CLASS)
          }
        }
      }, { threshold, rootMargin: '0px 0px -8% 0px' })

      observer.observe(el)
      revealObservers.set(el, observer)
    },

    unmounted(el) {
      revealObservers.get(el)?.disconnect()
      revealObservers.delete(el)
    },
  })
})
