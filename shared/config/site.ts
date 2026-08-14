/**
 * Konfigurasi bisnis yang dipakai bersama oleh client & server.
 *
 * PENTING (kebijakan konten): field yang belum diverifikasi pemilik usaha
 * sengaja dibiarkan kosong, BUKAN diisi data karangan. Komponen UI wajib
 * menyembunyikan blok terkait ketika nilainya kosong.
 * Daftar lengkap ada di TODO.md → "Data bisnis yang harus dikonfirmasi".
 */
export const BUSINESS = {
  brandName: 'LaundryKu',
  legalName: '', // Belum ada badan hukum terdaftar yang dikonfirmasi.
  taxId: '', // NPWP — belum dikonfirmasi.
  businessId: '', // NIB/izin usaha — belum dikonfirmasi.
  ownerName: 'Maulana Yusup Abdullah',
  email: 'maulanayusupp@gmail.com',
  phone: '', // Nomor telepon operasional — belum dikonfirmasi.
  whatsapp: '', // Nomor WhatsApp — belum dikonfirmasi.
  addressLine: '', // Alamat gerai — belum dikonfirmasi.
  city: '',
  postalCode: '',
  country: 'ID',
  foundedYear: 2026,
  instagram: '',
  tiktok: '',
} as const

/**
 * Jam operasional. `null` berarti tutup.
 * Diurutkan Senin → Minggu agar mudah dirender sebagai tabel.
 */
export const OPERATING_HOURS = [
  { day: 'monday', open: '08:00', close: '20:00' },
  { day: 'tuesday', open: '08:00', close: '20:00' },
  { day: 'wednesday', open: '08:00', close: '20:00' },
  { day: 'thursday', open: '08:00', close: '20:00' },
  { day: 'friday', open: '08:00', close: '20:00' },
  { day: 'saturday', open: '08:00', close: '18:00' },
  { day: 'sunday', open: '10:00', close: '16:00' },
] as const

/** Slot waktu antar-jemput yang bisa dipilih pelanggan saat checkout. */
export const PICKUP_SLOTS = [
  { id: 'morning', start: '08:00', end: '11:00' },
  { id: 'midday', start: '11:00', end: '14:00' },
  { id: 'afternoon', start: '14:00', end: '17:00' },
  { id: 'evening', start: '17:00', end: '20:00' },
] as const

/** Biaya antar-jemput (Rupiah). Gratis di atas ambang `freeThreshold`. */
export const DELIVERY = {
  pickupFee: 10000,
  freeThreshold: 150000,
} as const

/** Berapa hari ke depan pelanggan boleh menjadwalkan penjemputan. */
export const SCHEDULING_WINDOW_DAYS = 14

/** Tanggal berlaku dokumen legal (ISO). Perbarui saat isi dokumen berubah. */
export const LEGAL_EFFECTIVE_DATE = '2026-08-14'
