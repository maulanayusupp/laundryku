/**
 * generate-assets.mjs
 * -----------------------------------------------------------------------------
 * Membuat seluruh aset visual milik LaundryKu secara deterministik:
 *   - 12 ilustrasi paket (SVG) dengan palet + motif yang berbeda satu sama lain
 *   - favicon (SVG, PNG 32/180/192/512, ICO)
 *   - gambar Open Graph
 *
 * Aset digenerate lokal (bukan diambil dari CDN pihak ketiga) supaya tidak ada
 * gambar yang broken, lisensinya jelas, dan hasilnya benar-benar unik.
 *
 * Jalankan: npm run assets:generate
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PACKAGE_DIR = resolve(ROOT, 'public/images/packages')
const PUBLIC_DIR = resolve(ROOT, 'public')
const OG_DIR = resolve(ROOT, 'public/images/og')

const WIDTH = 900
const HEIGHT = 1125

/** PRNG deterministik supaya hasil generate selalu identik antar-build. */
function createRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0xffffffff
  }
}

function hashSeed(text) {
  let hash = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

const round = (value) => Math.round(value * 100) / 100

/* -----------------------------------------------------------------------------
 * Definisi visual tiap paket: palet + motif berbeda agar tidak ada yang kembar.
 * -------------------------------------------------------------------------- */
const ARTWORKS = [
  { slug: 'vanilla-cashmere', motif: 'bubbles', palette: ['#3A2718', '#A97B4C', '#F0D6A8', '#FDF3E2'], accent: '#FFE6B8' },
  { slug: 'citrus-sorbet', motif: 'burst', palette: ['#7A3B05', '#E2711D', '#FFB627', '#FFF3D6'], accent: '#FFD166' },
  { slug: 'midnight-jasmine', motif: 'petals', palette: ['#0B1120', '#25336B', '#6C7CE0', '#E6E9FF'], accent: '#C9B6FF' },
  { slug: 'cotton-cloud', motif: 'folds', palette: ['#1D3A5F', '#4C7FB5', '#A9D3F2', '#F2F9FF'], accent: '#D7ECFF' },
  { slug: 'matcha-mint', motif: 'leaves', palette: ['#123526', '#2F7D5B', '#7FD1A8', '#EAFBF1'], accent: '#A8F0CB' },
  { slug: 'royal-oud', motif: 'batik', palette: ['#2A1206', '#6E3A16', '#C08A4A', '#F6E7CF'], accent: '#D8B36A' },
  { slug: 'peach-blossom', motif: 'dots', palette: ['#5A2437', '#B85C74', '#F2A9AE', '#FFF0F0'], accent: '#FFC9C2' },
  { slug: 'caramel-macchiato', motif: 'lapel', palette: ['#2B1A10', '#7A4A25', '#CFA277', '#F8ECDF'], accent: '#E3BD90' },
  { slug: 'lavender-milk', motif: 'waves', palette: ['#2A2450', '#5B4EA0', '#B2A6E8', '#F3F0FF'], accent: '#D3C7FF' },
  { slug: 'sea-salt-breeze', motif: 'sneaker', palette: ['#062C3A', '#12798F', '#63D0DC', '#E7FBFD'], accent: '#8FEAF2' },
  { slug: 'honey-oat', motif: 'weave', palette: ['#3A2A08', '#8A6516', '#DDB martian', '#FBF2DC'], accent: '#EDCB7A' },
  { slug: 'rose-champagne', motif: 'gown', palette: ['#3D1226', '#8A2E52', '#E08CA8', '#FFEFF4'], accent: '#F5C9D6' },
]

/**
 * Nama paket untuk kartu Open Graph. Ini adalah nama merek yang identik di
 * kedua bahasa, jadi tidak perlu melewati i18n. Bila nama paket di
 * `i18n/locales/*.json` berubah, perbarui juga di sini.
 */
const PACKAGE_TITLES = {
  'vanilla-cashmere': 'Vanilla Cashmere',
  'citrus-sorbet': 'Citrus Sorbet',
  'midnight-jasmine': 'Midnight Jasmine',
  'cotton-cloud': 'Cotton Cloud',
  'matcha-mint': 'Matcha Mint',
  'royal-oud': 'Royal Oud',
  'peach-blossom': 'Peach Blossom',
  'caramel-macchiato': 'Caramel Macchiato',
  'lavender-milk': 'Lavender Milk',
  'sea-salt-breeze': 'Sea Salt Breeze',
  'honey-oat': 'Honey Oat',
  'rose-champagne': 'Rose Champagne',
}

/** Jumlah pilihan aroma di `shared/catalog/fragrances.ts`. */
const FRAGRANCE_COUNT = 7

// Perbaikan nilai palet yang harus valid hex (guard sederhana saat generate).
ARTWORKS.find((a) => a.slug === 'honey-oat').palette[2] = '#DDB65E'

/* -----------------------------------------------------------------------------
 * Motif — tiap fungsi mengembalikan potongan SVG yang khas untuk paket terkait.
 * -------------------------------------------------------------------------- */
const motifs = {
  bubbles(rand, { accent, light }) {
    let out = ''
    for (let i = 0; i < 26; i += 1) {
      const cx = round(rand() * WIDTH)
      const cy = round(rand() * HEIGHT)
      const r = round(18 + rand() * 92)
      out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${light}" stroke-opacity="${round(0.12 + rand() * 0.3)}" stroke-width="${round(1 + rand() * 3)}"/>`
      out += `<circle cx="${round(cx - r * 0.32)}" cy="${round(cy - r * 0.34)}" r="${round(r * 0.16)}" fill="${accent}" fill-opacity="${round(0.2 + rand() * 0.4)}"/>`
    }
    return out
  },

  burst(rand, { accent, light }) {
    const cx = WIDTH * 0.5
    const cy = HEIGHT * 0.46
    let out = ''
    for (let i = 0; i < 44; i += 1) {
      const angle = (i / 44) * Math.PI * 2
      const inner = 130 + rand() * 40
      const outer = 300 + rand() * 320
      out += `<line x1="${round(cx + Math.cos(angle) * inner)}" y1="${round(cy + Math.sin(angle) * inner)}" x2="${round(cx + Math.cos(angle) * outer)}" y2="${round(cy + Math.sin(angle) * outer)}" stroke="${light}" stroke-opacity="${round(0.12 + rand() * 0.35)}" stroke-width="${round(2 + rand() * 6)}" stroke-linecap="round"/>`
    }
    for (let i = 0; i < 4; i += 1) {
      out += `<circle cx="${cx}" cy="${cy}" r="${round(120 + i * 46)}" fill="none" stroke="${accent}" stroke-opacity="${round(0.4 - i * 0.08)}" stroke-width="2"/>`
    }
    out += `<circle cx="${cx}" cy="${cy}" r="112" fill="${accent}" fill-opacity="0.35"/>`
    return out
  },

  petals(rand, { accent, light }) {
    let out = ''
    for (let i = 0; i < 16; i += 1) {
      const cx = round(rand() * WIDTH)
      const cy = round(rand() * HEIGHT)
      const s = round(48 + rand() * 90)
      const rot = round(rand() * 360)
      out += `<g transform="translate(${cx} ${cy}) rotate(${rot})" opacity="${round(0.2 + rand() * 0.45)}">`
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * 360
        out += `<ellipse cx="0" cy="${round(-s * 0.5)}" rx="${round(s * 0.22)}" ry="${round(s * 0.5)}" fill="${p % 2 ? accent : light}" transform="rotate(${a})"/>`
      }
      out += `<circle r="${round(s * 0.14)}" fill="${accent}"/></g>`
    }
    return out
  },

  folds(rand, { accent, light }) {
    let out = ''
    for (let i = 0; i < 9; i += 1) {
      const y = round(90 + i * 118 + rand() * 24)
      const lift = round(40 + rand() * 70)
      out += `<path d="M-40 ${y} C ${WIDTH * 0.28} ${round(y - lift)}, ${WIDTH * 0.72} ${round(y + lift)}, ${WIDTH + 40} ${round(y - lift * 0.4)}" fill="none" stroke="${i % 2 ? accent : light}" stroke-opacity="${round(0.22 + rand() * 0.32)}" stroke-width="${round(6 + rand() * 16)}" stroke-linecap="round"/>`
    }
    return out
  },

  leaves(rand, { accent, light }) {
    let out = ''
    for (let i = 0; i < 22; i += 1) {
      const x = round(rand() * WIDTH)
      const y = round(rand() * HEIGHT)
      const s = round(50 + rand() * 110)
      const rot = round(rand() * 360)
      out += `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${round(0.22 + rand() * 0.4)}">`
      out += `<path d="M0 0 C ${round(s * 0.6)} ${round(-s * 0.5)}, ${round(s * 1.1)} ${round(-s * 0.1)}, ${s} ${round(s * 0.3)} C ${round(s * 0.5)} ${round(s * 0.6)}, ${round(s * 0.1)} ${round(s * 0.4)}, 0 0 Z" fill="${i % 3 ? light : accent}"/>`
      out += `<path d="M0 0 L ${s} ${round(s * 0.3)}" stroke="${accent}" stroke-opacity="0.6" stroke-width="2"/></g>`
    }
    return out
  },

  batik(rand, { accent, light }) {
    let out = ''
    const step = 150
    for (let x = -60; x < WIDTH + 120; x += step) {
      for (let y = -60; y < HEIGHT + 120; y += step) {
        const jx = round(x + rand() * 22)
        const jy = round(y + rand() * 22)
        out += `<g transform="translate(${jx} ${jy})" opacity="${round(0.28 + rand() * 0.4)}">`
        out += `<path d="M0 0 C 46 -46, 104 -46, 150 0 C 104 46, 46 46, 0 0 Z" fill="none" stroke="${light}" stroke-width="3"/>`
        out += `<circle cx="75" cy="0" r="13" fill="${accent}"/>`
        out += `<circle cx="30" cy="0" r="5" fill="${light}"/><circle cx="120" cy="0" r="5" fill="${light}"/></g>`
      }
    }
    return out
  },

  dots(rand, { accent, light }) {
    let out = ''
    for (let x = 40; x < WIDTH; x += 62) {
      for (let y = 40; y < HEIGHT; y += 62) {
        const r = round(4 + rand() * 16)
        out += `<circle cx="${round(x + rand() * 12)}" cy="${round(y + rand() * 12)}" r="${r}" fill="${r > 12 ? accent : light}" fill-opacity="${round(0.2 + rand() * 0.45)}"/>`
      }
    }
    return out
  },

  lapel(rand, { accent, light }) {
    const cx = WIDTH / 2
    let out = `<path d="M${cx - 250} ${HEIGHT} L${cx - 250} 300 Q${cx - 250} 180 ${cx - 110} 150 L${cx} 430 L${cx + 110} 150 Q${cx + 250} 180 ${cx + 250} 300 L${cx + 250} ${HEIGHT} Z" fill="${light}" fill-opacity="0.16" stroke="${light}" stroke-opacity="0.45" stroke-width="4"/>`
    out += `<path d="M${cx - 110} 150 L${cx} 430 L${cx - 40} 480 L${cx - 175} 220 Z" fill="${accent}" fill-opacity="0.4"/>`
    out += `<path d="M${cx + 110} 150 L${cx} 430 L${cx + 40} 480 L${cx + 175} 220 Z" fill="${accent}" fill-opacity="0.28"/>`
    for (let i = 0; i < 3; i += 1) {
      out += `<circle cx="${cx}" cy="${600 + i * 120}" r="14" fill="${accent}" fill-opacity="0.8"/>`
    }
    for (let i = 0; i < 40; i += 1) {
      out += `<circle cx="${round(rand() * WIDTH)}" cy="${round(rand() * HEIGHT)}" r="${round(1 + rand() * 3)}" fill="${light}" fill-opacity="${round(rand() * 0.5)}"/>`
    }
    return out
  },

  waves(rand, { accent, light }) {
    let out = ''
    for (let i = 0; i < 14; i += 1) {
      const y = round(60 + i * 78)
      const amp = round(24 + rand() * 46)
      let d = `M-40 ${y}`
      for (let x = 0; x <= WIDTH + 80; x += 90) {
        d += ` q 45 ${round(-amp)} 90 0`
      }
      out += `<path d="${d}" fill="none" stroke="${i % 3 === 0 ? accent : light}" stroke-opacity="${round(0.2 + rand() * 0.35)}" stroke-width="${round(3 + rand() * 7)}" stroke-linecap="round"/>`
    }
    return out
  },

  sneaker(rand, { accent, light }) {
    let out = `<g transform="translate(${WIDTH * 0.5} ${HEIGHT * 0.52}) rotate(-8)">`
    out += `<path d="M-300 90 Q-300 -10 -220 -20 L-120 -30 L-40 -120 Q10 -160 60 -120 L150 -30 Q260 -10 290 60 Q300 110 240 118 L-250 118 Q-300 118 -300 90 Z" fill="${light}" fill-opacity="0.2" stroke="${light}" stroke-opacity="0.55" stroke-width="5" stroke-linejoin="round"/>`
    out += `<path d="M-300 90 L290 78 Q300 112 240 118 L-250 118 Q-300 118 -300 90 Z" fill="${accent}" fill-opacity="0.55"/>`
    for (let i = 0; i < 5; i += 1) {
      out += `<path d="M${-90 + i * 44} ${-20 - i * 12} L${-30 + i * 44} ${-52 - i * 12}" stroke="${accent}" stroke-opacity="0.8" stroke-width="6" stroke-linecap="round"/>`
    }
    out += `</g>`
    for (let i = 0; i < 60; i += 1) {
      out += `<circle cx="${round(rand() * WIDTH)}" cy="${round(rand() * HEIGHT)}" r="${round(1 + rand() * 4)}" fill="${light}" fill-opacity="${round(rand() * 0.45)}"/>`
    }
    return out
  },

  weave(rand, { accent, light }) {
    let out = ''
    const cell = 58
    for (let x = 0; x < WIDTH + cell; x += cell) {
      for (let y = 0; y < HEIGHT + cell; y += cell) {
        const on = ((x / cell) + (y / cell)) % 2 === 0
        const c = on ? light : accent
        out += `<rect x="${x}" y="${y}" width="${round(cell * 0.82)}" height="${round(cell * 0.3)}" rx="6" fill="${c}" fill-opacity="${round(0.16 + rand() * 0.32)}"/>`
        out += `<rect x="${round(x + cell * 0.3)}" y="${round(y + cell * 0.36)}" width="${round(cell * 0.3)}" height="${round(cell * 0.55)}" rx="6" fill="${on ? accent : light}" fill-opacity="${round(0.14 + rand() * 0.28)}"/>`
      }
    }
    return out
  },

  gown(rand, { accent, light }) {
    const cx = WIDTH / 2
    const hem = HEIGHT - 90
    // Bodice (korset) dengan pinggang yang jelas, lalu rok mengembang bergelombang.
    let out = `<path d="M${cx - 120} 250 Q${cx} 210 ${cx + 120} 250 L${cx + 86} 470 Q${cx} 500 ${cx - 86} 470 Z" fill="${light}" fill-opacity="0.22" stroke="${light}" stroke-opacity="0.55" stroke-width="4"/>`
    out += `<path d="M${cx - 86} 470 Q${cx} 500 ${cx + 86} 470 C ${cx + 200} 640, ${cx + 250} 780, ${cx + 285} ${hem} Q${cx} ${hem + 70} ${cx - 285} ${hem} C ${cx - 250} 780, ${cx - 200} 640, ${cx - 86} 470 Z" fill="${light}" fill-opacity="0.16" stroke="${light}" stroke-opacity="0.5" stroke-width="4"/>`
    for (let i = -3; i <= 3; i += 1) {
      if (i === 0) continue
      out += `<path d="M${round(cx + i * 22)} 480 C ${round(cx + i * 58)} 650, ${round(cx + i * 76)} 790, ${round(cx + i * 88)} ${hem - 10}" fill="none" stroke="${accent}" stroke-opacity="${round(0.34 - Math.abs(i) * 0.06)}" stroke-width="3" stroke-linecap="round"/>`
    }
    out += `<path d="M${cx - 120} 250 L${cx - 170} 200 M${cx + 120} 250 L${cx + 170} 200" stroke="${light}" stroke-opacity="0.45" stroke-width="4" stroke-linecap="round"/>`
    out += `<circle cx="${cx}" cy="330" r="12" fill="${accent}" fill-opacity="0.8"/>`
    for (let i = 0; i < 70; i += 1) {
      const s = round(2 + rand() * 6)
      const x = round(rand() * WIDTH)
      const y = round(rand() * HEIGHT)
      out += `<path d="M${x} ${y - s} L${round(x + s * 0.35)} ${y} L${x} ${y + s} L${round(x - s * 0.35)} ${y} Z" fill="${accent}" fill-opacity="${round(0.3 + rand() * 0.5)}"/>`
    }
    return out
  },
}

/* -----------------------------------------------------------------------------
 * Komposisi SVG paket
 * -------------------------------------------------------------------------- */
function buildPackageSvg({ slug, motif, palette, accent }) {
  const rand = createRandom(hashSeed(slug))
  const [deep, mid, light, cream] = palette
  const motifMarkup = motifs[motif](rand, { accent, light, cream, mid })

  let blobs = ''
  for (let i = 0; i < 3; i += 1) {
    blobs += `<ellipse cx="${round(rand() * WIDTH)}" cy="${round(rand() * HEIGHT)}" rx="${round(220 + rand() * 260)}" ry="${round(200 + rand() * 240)}" fill="url(#glow-${slug})" opacity="${round(0.3 + rand() * 0.3)}"/>`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img">
  <defs>
    <linearGradient id="bg-${slug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${deep}"/>
      <stop offset="55%" stop-color="${mid}"/>
      <stop offset="100%" stop-color="${deep}"/>
    </linearGradient>
    <radialGradient id="glow-${slug}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${light}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${light}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sheen-${slug}" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="${cream}" stop-opacity="0"/>
      <stop offset="60%" stop-color="${cream}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${cream}" stop-opacity="0"/>
    </linearGradient>
    <filter id="grain-${slug}" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="${hashSeed(slug) % 900}"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg-${slug})"/>
  ${blobs}
  <g>${motifMarkup}</g>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sheen-${slug})"/>
  <rect width="${WIDTH}" height="${HEIGHT}" filter="url(#grain-${slug})" opacity="0.07"/>
  <rect x="26" y="26" width="${WIDTH - 52}" height="${HEIGHT - 52}" rx="34" fill="none" stroke="${cream}" stroke-opacity="0.28" stroke-width="2"/>
</svg>
`
}

/* -----------------------------------------------------------------------------
 * Favicon & Open Graph
 * -------------------------------------------------------------------------- */
function buildFaviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <defs>
    <linearGradient id="fav" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#111C33"/>
      <stop offset="100%" stop-color="#0B1120"/>
    </linearGradient>
    <linearGradient id="drop" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#63E6BE"/>
      <stop offset="100%" stop-color="#D8B36A"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="16" fill="url(#fav)"/>
  <circle cx="32" cy="34" r="18" fill="none" stroke="#D8B36A" stroke-opacity="0.55" stroke-width="2.5"/>
  <path d="M32 12 C 40 24, 46 29, 46 36 A 14 14 0 0 1 18 36 C 18 29, 24 24, 32 12 Z" fill="url(#drop)"/>
  <circle cx="26" cy="34" r="4" fill="#0B1120" fill-opacity="0.35"/>
  <circle cx="38" cy="41" r="2.5" fill="#0B1120" fill-opacity="0.28"/>
</svg>
`
}

/* -----------------------------------------------------------------------------
 * Kartu Open Graph (1200×630).
 *
 * Dirender sebagai JPEG, bukan SVG/PNG, karena:
 *   - Crawler WhatsApp, Instagram/Meta, dan X tidak merender SVG sama sekali.
 *   - WhatsApp memotong thumbnail bila berkasnya terlalu besar; JPEG mutu 82
 *     menahan ukuran jauh di bawah 300 KB, sedangkan PNG 1200×630 mudah
 *     menembus 400 KB.
 * -------------------------------------------------------------------------- */
const OG_WIDTH = 1200
const OG_HEIGHT = 630
/** Lebar panel ilustrasi di sisi kanan kartu. */
const OG_PANEL = 470

/** Latar gelap bersama untuk semua kartu OG. */
function buildOgBackgroundSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}" width="${OG_WIDTH}" height="${OG_HEIGHT}">
  <defs>
    <linearGradient id="og-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B1120"/>
      <stop offset="55%" stop-color="#16224A"/>
      <stop offset="100%" stop-color="#0B1120"/>
    </linearGradient>
    <radialGradient id="og-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#63E6BE" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="#63E6BE" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#og-bg)"/>
  <circle cx="150" cy="560" r="280" fill="url(#og-glow)" opacity="0.7"/>
</svg>
`
}

/** Lapisan teks + gradasi yang ditumpuk di atas ilustrasi. */
function buildOgOverlaySvg({ eyebrow, title, lines, footer, titleSize = 76 }) {
  const bodyLines = lines
    .map((line, index) => `<text x="80" y="${430 + index * 42}" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="#B9C2D6">${escapeXml(line)}</text>`)
    .join('\n  ')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}" width="${OG_WIDTH}" height="${OG_HEIGHT}">
  <defs>
    <linearGradient id="og-accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#63E6BE"/>
      <stop offset="100%" stop-color="#D8B36A"/>
    </linearGradient>
  </defs>
  <text x="80" y="210" font-family="Georgia, 'Times New Roman', serif" font-size="28" letter-spacing="7" fill="#D8B36A">${escapeXml(eyebrow)}</text>
  <rect x="80" y="248" width="64" height="4" rx="2" fill="url(#og-accent)"/>
  <text x="80" y="352" font-family="Georgia, 'Times New Roman', serif" font-size="${titleSize}" fill="#F6F2EA">${escapeXml(title)}</text>
  ${bodyLines}
  <text x="80" y="546" font-family="Helvetica, Arial, sans-serif" font-size="24" letter-spacing="3" fill="#63E6BE">${escapeXml(footer)}</text>
</svg>
`
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Susun satu kartu OG: latar gelap, panel ilustrasi di kanan, lalu lapisan teks.
 * `artworkSvg` boleh null untuk kartu brand tanpa ilustrasi paket.
 */
async function composeOgCard({ artworkSvg, overlay }) {
  // density 72 = 1 unit SVG menjadi tepat 1 piksel. Wajib, karena nilai lain
  // (mis. 96) membuat librsvg menskalakan kanvas sehingga koordinat panel
  // ilustrasi dan gradasi tidak lagi sejajar dengan lapisan teks.
  const background = await sharp(Buffer.from(buildOgBackgroundSvg()), { density: 72 })
    .png()
    .toBuffer()

  const layers = []

  if (artworkSvg) {
    // Diperbesar 12% lalu dipotong dari tengah agar bingkai membulat milik
    // ilustrasi paket tidak ikut terlihat sebagai garis di tepi kartu.
    const oversize = 1.12
    const panel = await sharp(Buffer.from(artworkSvg), { density: 72 })
      .resize(Math.round(OG_PANEL * oversize), Math.round(OG_HEIGHT * oversize), {
        fit: 'cover',
        position: 'centre',
      })
      .extract({
        left: Math.round((OG_PANEL * oversize - OG_PANEL) / 2),
        top: Math.round((OG_HEIGHT * oversize - OG_HEIGHT) / 2),
        width: OG_PANEL,
        height: OG_HEIGHT,
      })
      .png()
      .toBuffer()

    // Sisi kiri ilustrasi dibuat memudar lewat alpha mask, bukan ditimpa
    // persegi gelap. Dengan begitu ilustrasi menyatu dengan gradasi latar
    // dan tidak muncul garis sambungan vertikal.
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${OG_PANEL}" height="${OG_HEIGHT}">
  <defs>
    <linearGradient id="mask" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#fff" stop-opacity="0"/>
      <stop offset="55%" stop-color="#fff" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#fff" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect width="${OG_PANEL}" height="${OG_HEIGHT}" fill="url(#mask)"/>
</svg>`)

    const fadedPanel = await sharp(panel)
      .composite([{ input: await sharp(mask, { density: 72 }).png().toBuffer(), blend: 'dest-in' }])
      .png()
      .toBuffer()

    layers.push({ input: fadedPanel, left: OG_WIDTH - OG_PANEL, top: 0 })
  }

  const overlayBuffer = await sharp(Buffer.from(buildOgOverlaySvg(overlay)), { density: 72 })
    .png()
    .toBuffer()
  layers.push({ input: overlayBuffer, left: 0, top: 0 })

  return sharp(background)
    .composite(layers)
    .jpeg({ quality: 82, progressive: true, mozjpeg: true })
    .toBuffer()
}

/** Bungkus PNG menjadi container .ico (ICO mendukung payload PNG apa adanya). */
function pngToIco(pngBuffer, size) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)

  const entry = Buffer.alloc(16)
  entry.writeUInt8(size >= 256 ? 0 : size, 0)
  entry.writeUInt8(size >= 256 ? 0 : size, 1)
  entry.writeUInt8(0, 2)
  entry.writeUInt8(0, 3)
  entry.writeUInt16LE(1, 4)
  entry.writeUInt16LE(32, 6)
  entry.writeUInt32LE(pngBuffer.length, 8)
  entry.writeUInt32LE(header.length + entry.length, 12)

  return Buffer.concat([header, entry, pngBuffer])
}

async function main() {
  await mkdir(PACKAGE_DIR, { recursive: true })
  await mkdir(resolve(PUBLIC_DIR, 'images'), { recursive: true })

  for (const artwork of ARTWORKS) {
    const svg = buildPackageSvg(artwork)
    await writeFile(resolve(PACKAGE_DIR, `${artwork.slug}.svg`), svg, 'utf8')
  }
  console.log(`✓ ${ARTWORKS.length} ilustrasi paket dibuat di public/images/packages`)

  const faviconSvg = buildFaviconSvg()
  await writeFile(resolve(PUBLIC_DIR, 'favicon.svg'), faviconSvg, 'utf8')

  const faviconBuffer = Buffer.from(faviconSvg)
  const pngTargets = [
    { size: 32, name: 'favicon-32x32.png' },
    { size: 16, name: 'favicon-16x16.png' },
    { size: 180, name: 'apple-touch-icon.png' },
    { size: 192, name: 'android-chrome-192x192.png' },
    { size: 512, name: 'android-chrome-512x512.png' },
  ]

  for (const target of pngTargets) {
    const png = await sharp(faviconBuffer, { density: 384 })
      .resize(target.size, target.size)
      .png()
      .toBuffer()
    await writeFile(resolve(PUBLIC_DIR, target.name), png)
  }

  const icoSource = await sharp(faviconBuffer, { density: 384 }).resize(48, 48).png().toBuffer()
  await writeFile(resolve(PUBLIC_DIR, 'favicon.ico'), pngToIco(icoSource, 48))
  console.log('✓ favicon (SVG, PNG 16/32/180/192/512, ICO) dibuat')

  // -- Kartu Open Graph ------------------------------------------------------
  await mkdir(OG_DIR, { recursive: true })

  const coverArtwork = ARTWORKS.find(item => item.slug === 'midnight-jasmine')
  const cover = await composeOgCard({
    artworkSvg: buildPackageSvg(coverArtwork),
    overlay: {
      eyebrow: 'ATELIER LAUNDRY',
      title: 'LaundryKu',
      lines: [
        'Antar-jemput, dicuci per jenis kain,',
        'dan diwangikan sesuai pilihanmu.',
      ],
      footer: `${ARTWORKS.length} PAKET SIGNATURE · ${FRAGRANCE_COUNT} PILIHAN AROMA`,
    },
  })
  await writeFile(resolve(OG_DIR, 'cover.jpg'), cover)

  // Satu kartu per paket: halaman detail tidak boleh memakai ilustrasi SVG
  // sebagai og:image karena crawler media sosial tidak merender SVG.
  for (const artwork of ARTWORKS) {
    const card = await composeOgCard({
      artworkSvg: buildPackageSvg(artwork),
      overlay: {
        eyebrow: 'PAKET SIGNATURE',
        title: PACKAGE_TITLES[artwork.slug],
        lines: ['LaundryKu — Atelier Laundry'],
        footer: 'ANTAR-JEMPUT · PILIH AROMANYA SENDIRI',
        titleSize: PACKAGE_TITLES[artwork.slug].length > 16 ? 58 : 68,
      },
    })
    await writeFile(resolve(OG_DIR, `${artwork.slug}.jpg`), card)
  }

  console.log(`✓ ${ARTWORKS.length + 1} kartu Open Graph (JPEG 1200×630) dibuat di public/images/og`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
