/**
 * Sumber tunggal struktur navigasi.
 * Header, menu mobile, dan footer semuanya membaca dari sini supaya tidak ada
 * daftar tautan yang tertinggal saat halaman baru ditambahkan.
 */
export interface NavItem {
  /** Path tanpa awalan bahasa; dilokalkan lewat `useLocalePath()`. */
  to: string
  /** Kunci i18n label tautan. */
  labelKey: string
}

/** Tautan utama di header dan menu mobile. */
export const MAIN_NAV: NavItem[] = [
  { to: '/services', labelKey: 'nav.services' },
  { to: '/about', labelKey: 'nav.about' },
  { to: '/faq', labelKey: 'nav.faq' },
  { to: '/compliance', labelKey: 'nav.compliance' },
  { to: '/contact', labelKey: 'nav.contact' },
]

/** Dokumen kepatuhan; dipakai footer dan halaman /compliance. */
export const LEGAL_NAV: NavItem[] = [
  { to: '/legal/terms', labelKey: 'compliance.documents.terms.title' },
  { to: '/legal/privacy', labelKey: 'compliance.documents.privacy.title' },
  { to: '/legal/cookies', labelKey: 'compliance.documents.cookies.title' },
  { to: '/legal/refund', labelKey: 'compliance.documents.refund.title' },
  { to: '/legal/accessibility', labelKey: 'compliance.documents.accessibility.title' },
]

export function useNavigation() {
  const localePath = useLocalePath()

  const mainNav = computed(() =>
    MAIN_NAV.map(item => ({ ...item, path: localePath(item.to) })))

  const legalNav = computed(() =>
    LEGAL_NAV.map(item => ({ ...item, path: localePath(item.to) })))

  return { mainNav, legalNav }
}
