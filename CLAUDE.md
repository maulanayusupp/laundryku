# CLAUDE.md — Panduan Kerja di Repo LaundryKu

Dokumen ini adalah aturan main untuk siapa pun (manusia atau AI) yang menyentuh
repo ini. **Perbarui file ini setiap kali ada perubahan aturan kode, penambahan
fitur, atau perubahan praktik data.**

---

## 1. Ringkasan proyek

LaundryKu adalah website pemasaran **dan** ecommerce untuk layanan laundry
antar-jemput. Pengunjung dapat menelusuri 12 paket signature, memilih aroma dan
layanan tambahan, memasukkannya ke keranjang, lalu mengirim pesanan lewat
checkout.

| Aspek | Nilai |
| --- | --- |
| Framework | Nuxt 4 (Vue 3, TypeScript, SSR) |
| State | Pinia |
| Styling | SCSS terpusat (tanpa CSS inline) |
| Bahasa | Indonesia (default) + English, via `@nuxtjs/i18n` |
| SEO | `useSeo()` + JSON-LD + sitemap + robots |
| Node | 20 LTS (lihat catatan kompatibilitas di §10) |

---

## 2. Struktur direktori

```
app/
  assets/scss/       Seluruh styling (lihat §4)
  components/
    base/            Primitif UI (BaseButton, BaseIcon, BaseField, …)
    common/          Blok halaman umum (SectionHead, PageHead, AppBreadcrumb)
    catalog/         Komponen katalog (PackageCard)
    home/            Section-section beranda
    layout/          Header, footer, drawer, toast, utilitas gulir
    legal/           Kerangka dokumen legal
  composables/       useSeo, useCatalogContent, useNavigation, useFaq, …
  layouts/           default.vue
  pages/             Rute aplikasi
  plugins/           Directive v-reveal
  services/          Lapisan akses data (catalog, order, contact, http)
  stores/            Pinia store (cart, ui)
  utils/             Helper murni (format, validation, icons) — auto-import
i18n/
  i18n.config.ts     Konfigurasi vue-i18n
  locales/           id.json, en.json — SATU-SATUNYA tempat teks statis
server/
  api/               Endpoint POST orders & contact
  utils/             Validasi & pembuat kode referensi sisi server
shared/              Dipakai bersama client & server (alias `#shared`)
  catalog/           Data 12 paket, aroma, add-on
  config/site.ts     Data bisnis, jam operasional, biaya antar-jemput
  types/             Tipe domain
  utils/pricing.ts   Perhitungan harga (sumber kebenaran tunggal)
scripts/             Generator aset (ilustrasi paket, favicon, OG image)
public/              Aset statis hasil generate
```

**Aturan penempatan:**

- Fungsi murni tanpa state → `app/utils/`
- Butuh reaktivitas / composable Nuxt → `app/composables/`
- Akses data (sekarang statis, nanti HTTP/CMS) → `app/services/`
- Dipakai server **dan** client → `shared/`

---

## 3. Aturan konten (paling penting)

1. **Jangan over-claim.** Tidak boleh ada klaim "terbaik", "nomor satu",
   "100% bersih", "garansi hasil sempurna", atau sertifikasi yang tidak dimiliki.
2. **Tulis batasannya juga.** Halaman beranda memuat section "Yang kami
   janjikan, dan yang belum bisa kami janjikan" — pertahankan pendekatan ini.
3. **Jangan mengarang data bisnis.** Alamat, nomor telepon, badan hukum, dan
   nomor izin belum ada. Field-nya dikosongkan di `shared/config/site.ts` dan
   komponen **wajib** menyembunyikan blok terkait saat nilainya kosong.
   Jangan pernah mengisinya dengan contoh/dummy.
4. **Jangan buat testimoni atau statistik palsu.** Angka yang ditampilkan di
   beranda hanyalah fakta yang bisa diverifikasi dari isi website sendiri
   (jumlah paket, jumlah aroma, estimasi tercepat).
5. **Harga adalah data contoh.** Ditandai di `shared/catalog/packages.ts` dan
   dicatat di `TODO.md`. UI selalu menyebut "estimasi", bukan tagihan final.

---

## 3b. Aturan kartu Open Graph (preview WhatsApp / Instagram / Meta)

Crawler WhatsApp, Instagram/Meta, dan X **tidak merender SVG**. Karena ilustrasi
paket berformat SVG, setiap halaman memakai kartu JPEG terpisah di
`public/images/og/`:

- `cover.jpg` — kartu brand, dipakai semua halaman non-produk.
- `<slug>.jpg` — satu kartu per paket, dipakai halaman `/services/<slug>`.

Aturan yang wajib dijaga:

1. **`og:image` tidak boleh SVG.** Prop `image` pada `useSeo()` hanya menerima
   JPEG/PNG 1200×630.
2. **Ukuran berkas di bawah ~300 KB.** WhatsApp membuang thumbnail yang lebih
   besar. Kartu saat ini 29–40 KB (JPEG mutu 82).
3. **Dimensi harus tepat 1200×630**, sesuai `og:image:width/height` yang
   dideklarasikan `useSeo()`. Di `scripts/generate-assets.mjs` hal ini dijaga
   dengan `density: 72` saat merender SVG (nilai lain membuat librsvg
   menskalakan kanvas sehingga koordinat teks dan ilustrasi tidak sejajar).
4. **`og:image:secure_url` dan `og:image:type` ikut disertakan** — WhatsApp
   membaca `secure_url` lebih dulu.
5. Menambah paket berarti menambah entri di `PACKAGE_TITLES` pada
   `scripts/generate-assets.mjs`, lalu jalankan `npm run assets:generate`.
6. Setelah domain produksi berubah, minta ulang scraping di
   [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
   karena WhatsApp dan Instagram memakai cache Meta.

---

## 4. Aturan styling

- **Tidak ada CSS inline.** Tidak ada atribut `style="..."`, tidak ada
  `:style` binding, dan tidak ada blok `<style>` di dalam komponen.
  Seluruh styling hidup di `app/assets/scss/**`.
- **Satu-satunya pengecualian** adalah menulis **CSS custom property** dari
  JavaScript untuk nilai yang benar-benar dinamis
  (`el.style.setProperty('--px', …)`). Nilai warna/ukuran tetap didefinisikan
  di SCSS. Contoh sah: paralaks hero, progres slider, progres gulir, jeda
  animasi `v-reveal`.
- **Warna per paket & per aroma** memakai kelas tema di
  `components/_themes.scss` (`pkg-theme--<slug>`, `scent-theme--<id>`),
  bukan style binding. Palet di file itu **harus selaras** dengan palet di
  `scripts/generate-assets.mjs`; ubah keduanya bersamaan.
- Import urutan di `main.scss`: token → reset → tipografi → animasi → utility →
  komponen → layout → halaman.
- Barrel `abstracts/index.scss` di-inject otomatis ke setiap file SCSS dan blok
  `<style lang="scss">` lewat `vite.css.preprocessorOptions`. Karena itu
  `main.scss` **tidak boleh** meng-`@use` abstracts lagi (akan duplikat modul).
- Penamaan kelas: BEM longgar (`block__element--modifier`).
- Breakpoint hanya lewat mixin `from()` / `until()`.

---

## 5. Aturan multibahasa

- **Semua teks statis wajib berada di `i18n/locales/id.json` dan `en.json`.**
  Tidak boleh ada kalimat yang ditulis langsung di komponen.
- Menambah/mengubah teks berarti **mengubah kedua file locale**. Struktur kunci
  di keduanya harus identik.
- Data katalog menyimpan **kunci** (`nameKey`, `noteKey`) atau slug, bukan
  kalimat. Penerjemahannya dilakukan `useCatalogContent()`.
- Bila jumlah item bertambah (mis. poin `care` sebuah paket, atau jumlah FAQ),
  perbarui juga penghitungnya: `careCount` di `packages.ts`, `FAQ_COUNT` di
  `useFaq.ts`.
- Mata uang selalu diformat gaya Indonesia (`Rp12.000`) walau UI berbahasa
  Inggris — lihat komentar di `app/utils/format.ts`.
- Bahasa default Indonesia; English memakai prefix `/en`. Deteksi bahasa
  browser **dimatikan dengan sengaja** (alasan ada di `nuxt.config.ts`).

---

## 6. Aturan komponen

- Auto-import komponen memakai `pathPrefix: false`, sehingga
  `components/home/HeroSection.vue` dipakai sebagai `<HeroSection>`.
  **Konsekuensinya: nama file komponen harus unik di seluruh proyek.**
- Komponen hanya membawa nama kelas; tidak ada styling di dalamnya.
- Props diketik eksplisit dengan `withDefaults(defineProps<…>())`.
- Ikon selalu lewat `<BaseIcon name="…" />`; tambah ikon baru di
  `app/utils/icons.ts`.
- Aksesibilitas yang wajib dijaga: `aria-label` pada tombol ikon, `aria-expanded`
  pada accordion & toggle, fokus terlihat (mixin `focus-ring`), skip link,
  penghormatan `prefers-reduced-motion`.

---

## 7. Aturan data & harga

- **Perhitungan harga hanya boleh lewat `shared/utils/pricing.ts`.**
  Jangan menghitung total secara ad-hoc di komponen.
- Server **selalu menghitung ulang** total dari katalog
  (`server/api/orders.post.ts`). Total yang dikirim client diabaikan.
- Validasi ditulis dua kali dengan sengaja: `app/utils/validation.ts` untuk
  umpan balik cepat, `server/utils/validation.ts` sebagai penentu.
- Pesan error yang dikembalikan API berupa **kunci i18n**, bukan kalimat jadi.

---

## 8. Alur wajib saat menambah sesuatu

Menambah **paket baru**:
1. Tambah entri di `shared/catalog/packages.ts`.
2. Tambah palet di `scripts/generate-assets.mjs` **dan** `components/_themes.scss`.
3. Jalankan `npm run assets:generate`.
4. Tambah teks (`name`, `tagline`, `description`, `ideal`, `care.*`) di **kedua**
   file locale, dan pastikan `careCount` cocok.

Menambah **halaman baru**:
1. Buat file di `app/pages/`.
2. Panggil `useSeo()` — tanpa itu halaman kehilangan meta.
3. Tambahkan teks ke kedua locale.
4. Daftarkan di `app/composables/useNavigation.ts` bila perlu muncul di menu.
5. Bila menyangkut aturan/kebijakan, perbarui `app/pages/compliance.vue` dan
   dokumen legal terkait.

Menambah **fitur atau mengubah praktik data**:
1. Perbarui `CLAUDE.md` (file ini).
2. Perbarui halaman `/compliance` dan dokumen legal yang terdampak.
3. Perbarui kedua file locale.
4. Catat sisa pekerjaan di `TODO.md`.

---

## 9. Perintah

```bash
npm run dev               # server pengembangan
npm run build             # build produksi
npm run preview           # pratinjau hasil build
npm run lint              # ESLint
npm run lint:fix          # ESLint + perbaikan otomatis
npm run assets:generate   # regenerate ilustrasi paket, favicon, OG image
```

---

## 10. Catatan kompatibilitas Node

Proyek berjalan di **Node 20 LTS**, dan dua bagian toolchain mengasumsikan Node
21/22. Keduanya sudah ditangani; jangan hapus penanganannya tanpa menaikkan
versi Node minimum:

1. `cssnano` dimatikan di `nuxt.config.ts` (memakai `Set.prototype.isSubsetOf`).
   Minifikasi CSS ditangani esbuild.
2. `eslint.config.mjs` memuat polyfill `Object.groupBy` untuk
   `eslint-flat-config-utils`.

---

## 11. Konvensi Git

- Commit author **wajib**: `Maulana Yusup Abdullah <maulanayusupp@gmail.com>`.
  Jangan memakai identitas AI agent apa pun.
- Pesan commit memakai gaya Conventional Commits (`feat:`, `fix:`, `docs:`,
  `chore:`, `style:`, `refactor:`).
- Setiap perubahan langsung di-commit dan di-push.
