/**
 * Kumpulan ikon garis (stroke) 24×24 yang dipakai <BaseIcon>.
 *
 * Semua path digambar sendiri untuk proyek ini agar tidak bergantung pada
 * paket ikon eksternal. Menambah ikon: tambahkan satu entri di bawah, lalu
 * pakai `<BaseIcon name="nama-baru" />`.
 *
 * Konten peta ini adalah konstanta internal (bukan input pengguna), sehingga
 * aman dirender dengan `v-html` di dalam <BaseIcon>.
 */
export const ICONS = {
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.2l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.3L20.5 7H6"/>',
  check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.2l2.8 2.8L16.3 9.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  arrowRight: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
  arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  phone: '<path d="M6.2 3.5h3l1.5 4-2 1.4a12 12 0 0 0 6.4 6.4l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 4.2 5.7a2 2 0 0 1 2-2.2Z"/>',
  mapPin: '<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.4l3.4 2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  droplet: '<path d="M12 3.2c3.4 4.6 6 7 6 10a6 6 0 0 1-12 0c0-3 2.6-5.4 6-10Z"/>',
  sparkle: '<path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.7L12 18l-1.7-5.6L4.8 10.7 10.3 9Z"/><path d="M18.5 3.5v3M20 5h-3"/>',
  leaf: '<path d="M20 4c0 8-4.6 13-11 13a5.5 5.5 0 0 1-.7-11C13 5.2 16 4.5 20 4Z"/><path d="M4.5 20c2.5-4.5 6-7.6 10.5-9.5"/>',
  shield: '<path d="M12 3 5 6v6c0 4.4 3 7.7 7 9 4-1.3 7-4.6 7-9V6Z"/><path d="M9.2 12.2 11.4 14.4 15 10.6"/>',
  truck: '<path d="M2.5 6.5h10.5v10H2.5z"/><path d="M13 10h4l3.5 3.2v3.3H13z"/><circle cx="7" cy="18.5" r="1.8"/><circle cx="17" cy="18.5" r="1.8"/>',
  hanger: '<path d="M12 8a2.4 2.4 0 1 1 2.4-2.4"/><path d="M12 8v2.4L3.6 16.2A1.4 1.4 0 0 0 4.4 19h15.2a1.4 1.4 0 0 0 .8-2.8L12 10.4"/>',
  shirt: '<path d="M8.5 3.5 4 6l1.6 4 2.2-.8V20.5h8.4V9.2l2.2.8L20 6l-4.5-2.5a3.6 3.6 0 0 1-7 0Z"/>',
  box: '<path d="M12 3 3.5 7.3v9.4L12 21l8.5-4.3V7.3Z"/><path d="M3.5 7.3 12 11.7l8.5-4.4M12 11.7V21"/>',
  scale: '<path d="M12 4v16M7 20h10M6 8h12"/><path d="M6 8 3 14h6ZM18 8l-3 6h6Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.9" r="0.9" fill="currentColor" stroke="none"/>',
  alert: '<path d="M12 4.5 21 19.5H3Z"/><path d="M12 10v4"/><circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none"/>',
  star: '<path d="m12 4 2.4 5 5.6.8-4 4 .9 5.6L12 16.7 7.1 19.4l1-5.6-4.1-4L9.6 9Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.4 2.6 3.6 5.7 3.6 9S14.4 18.4 12 21c-2.4-2.6-3.6-5.7-3.6-9S9.6 5.6 12 3Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  document: '<path d="M6 3h7l5 5v13H6Z"/><path d="M13 3v5h5"/><path d="M9 13h6M9 17h6"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.2" fill="currentColor" stroke="none"/>',
  users: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><path d="M16 6.4a3.2 3.2 0 0 1 0 6.2M17.5 19.5a5.6 5.6 0 0 0-2-4.3"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4.5h-4.5"/>',
  lock: '<rect x="4.5" y="10" width="15" height="10.5" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
} as const

export type IconName = keyof typeof ICONS
