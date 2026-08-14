# TODO — LaundryKu

Daftar pekerjaan lanjutan. Urutan di dalam setiap bagian kira-kira dari yang
paling mendesak.

---

## 🔴 Data bisnis yang harus dikonfirmasi pemilik usaha

Semua item di bawah ini **sengaja dikosongkan** di kode, bukan diisi data
karangan. Website menyembunyikan blok terkait selama nilainya kosong.
Isi di `shared/config/site.ts`.

- [ ] **Harga 12 paket** — angka di `shared/catalog/packages.ts` masih data
      contoh. Konfirmasi harga riil per satuan sebelum dipakai transaksi.
- [ ] **Minimum pesanan & estimasi waktu** tiap paket — sekarang masih perkiraan.
- [ ] **Biaya antar-jemput** dan ambang gratis ongkir (`DELIVERY` di `site.ts`).
- [ ] **Alamat gerai** (`addressLine`, `city`, `postalCode`).
- [ ] **Nomor telepon operasional** (`phone`) dan **nomor WhatsApp** (`whatsapp`).
- [ ] **Badan hukum** (`legalName`), **NPWP** (`taxId`), **NIB/izin usaha**
      (`businessId`) — begitu tersedia, tampilkan di `/compliance` dan
      `/legal/privacy` (bagian pengendali data).
- [ ] **Jam operasional** (`OPERATING_HOURS`) — sekarang masih asumsi awal.
- [ ] **Area layanan** — halaman `/about` dan FAQ menyebut area masih
      difinalkan; ganti setelah ditentukan.
- [ ] **Akun media sosial** (`instagram`, `tiktok`).
- [x] **Domain produksi** — default sudah `https://laundryku-ten.vercel.app`.
      Ganti `NUXT_PUBLIC_SITE_URL` bila nanti pindah ke domain sendiri, lalu
      minta ulang scraping di Facebook Sharing Debugger agar cache preview
      WhatsApp/Instagram ikut diperbarui.

---

## 🟠 Fungsional yang belum terpasang

- [ ] **Penyimpanan pesanan.** `POST /api/orders` memvalidasi dan menghitung
      total, tetapi belum menyimpan ke database. Rencana: tabel `orders` +
      `order_items` (Postgres/Supabase), atau minimal Google Sheets/Airtable
      untuk tahap awal.
- [ ] **Notifikasi email.** Pesanan dan pesan kontak belum dikirim ke inbox
      mana pun. Perlu integrasi (Resend / Postmark / SMTP) untuk:
      konfirmasi ke pelanggan + notifikasi ke tim.
- [ ] **Pengiriman pesan kontak.** `POST /api/contact` baru mengembalikan nomor
      tiket. Setelah email aktif, perbarui teks di `contact.form.successText`.
- [ ] **Rate limiting / anti-spam** pada kedua endpoint (mis. honeypot +
      pembatasan per IP). Wajib sebelum website dipublikasikan.
- [ ] **Pembayaran online.** Belum aktif dan sudah dinyatakan terbuka di UI
      (`checkout.payment.onlineUnavailable`), FAQ, dan `/compliance`.
      Bila nanti diaktifkan, ketiga tempat itu **wajib** diperbarui, begitu pula
      `legal/privacy` (data pembayaran) dan `legal/terms`.
- [ ] **Pelacakan pesanan** — halaman `/track` dengan input kode `LDK-XXXXXX`.
- [ ] **Akun pelanggan** — riwayat pesanan, alamat tersimpan, pesan ulang.
- [ ] **Kupon / kode promo** pada checkout.
- [ ] **Cek ketersediaan slot penjemputan** secara nyata (sekarang semua slot
      selalu bisa dipilih dan dikonfirmasi manual).

---

## 🟡 Konten & pemasaran

- [ ] **Testimoni pelanggan asli** — sengaja belum ada karena tidak boleh
      dikarang. Tambahkan setelah ada izin tertulis dari pelanggan.
- [ ] **Foto nyata gerai, tim, dan hasil kerja** untuk melengkapi ilustrasi
      generatif yang ada sekarang.
- [ ] **Blog / artikel perawatan kain** — bagus untuk SEO jangka panjang
      (mis. "cara merawat batik", "kenapa baju olahraga tetap bau").
- [ ] **Halaman per area layanan** untuk SEO lokal.
- [ ] **Perluasan FAQ** — tambah entri di kedua locale lalu naikkan `FAQ_COUNT`
      di `app/composables/useFaq.ts`.
- [ ] **Paket bundling / langganan bulanan.**

---

## 🟢 Teknis & kualitas

- [ ] **Pengujian otomatis** — Vitest untuk `shared/utils/pricing.ts` dan
      validasi, Playwright untuk alur checkout.
- [ ] **Analitik yang menghormati privasi** (mis. Plausible/Umami). Bila
      dipasang, **wajib** memperbarui `legal/cookies` yang saat ini menyatakan
      tidak ada analitik pihak ketiga.
- [ ] **Slug URL terlokalisasi** (mis. `/paket` untuk ID, `/packages` untuk EN)
      memakai `customRoutes` dari `@nuxtjs/i18n`.
- [ ] **Deteksi bahasa browser** — dimatikan karena memicu hydration mismatch
      pada redirect root. Bisa dihidupkan lagi bila dilakukan di edge/middleware
      server sebelum render.
- [ ] **Audit aksesibilitas independen** — `legal/accessibility` saat ini
      menyatakan terus terang bahwa audit belum pernah dilakukan.
- [ ] **Audit Lighthouse** (performa, SEO, best practice) pada domain produksi.
- [ ] **Naikkan runtime ke Node 22** lalu hapus dua penanganan kompatibilitas
      di `CLAUDE.md` §10 (cssnano dan polyfill `Object.groupBy`).
- [ ] **Host font secara lokal** — sekarang Fraunces & Plus Jakarta Sans dimuat
      dari Google Fonts, yang berarti permintaan ke pihak ketiga.
      Menghosting sendiri menghilangkannya sekaligus menyederhanakan
      `legal/cookies`.
- [ ] **Bahasa tambahan** (mis. Jawa/Sunda) — struktur i18n sudah siap;
      cukup tambah file locale dan entri di `nuxt.config.ts`.
- [ ] **CI** — jalankan `lint` + `build` pada setiap push.
