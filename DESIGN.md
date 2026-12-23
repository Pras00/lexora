---
name: Lexora
description: Joyful Sunlit Bookshop Design System for Digital Library & Physical Circulation
colors:
  lib-cobalt: "#3730A3"
  lib-cobalt-bright: "#4338CA"
  lib-cobalt-dark-action: "#4F46E5"
  lib-cobalt-dark-surface: "#1D1B4B"
  lib-cobalt-soft: "#E5E9FF"
  lib-ink: "#171B2C"
  lib-ink-soft: "#222842"
  lib-paper: "#FFFDF7"
  lib-page: "#FFFFFF"
  lib-stone: "#F3ECE0"
  lib-line: "#E6DEC9"
  lib-muted: "#59574F"
  lib-gold: "#F2A918"
  lib-gold-soft: "#FEF4D6"
  lib-vermilion: "#E05A2B"
  lib-sage: "#15803D"
  lib-sage-soft: "#E4F6EA"
  auth-dark-canvas: "#0F1220"
  auth-dark-surface: "#171C30"
  auth-dark-ink: "#F1F3F9"
  auth-dark-muted: "#9CA3B8"
  auth-dark-accent: "#818CF8"
typography:
  landing-display:
    fontFamily: "Fraunces, Georgia, serif"
    fontWeight: 800
    lineHeight: 0.94-1.08
    letterSpacing: "-0.03em"
  body-and-ui:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "15px"
    lineHeight: 1.6
    fontWeight: 400
  catalog-index:
    fontFamily: "Courier Prime, monospace"
    fontWeight: 700
    letterSpacing: "0.04em"
  internal-app:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontWeight: 400-800
---

# Design System — Lexora

## 1. Overview
Lexora mengusung estetika **Joyful Sunlit Bookshop** — hangat, tertata, taktil seperti perpustakaan fisik nyata, namun bersih dan modern untuk sirkulasi digital.

Prinsip utama:
- **Brand Color yang Disiplin:** Cobalt (`#3730A3` light / `#4F46E5` dark) sebagai warna identitas dan aksi utama. Emas (`#F2A918`) disimpan khusus sebagai aksen tanda tangan kecil (titik wordmark dan pita pembatas buku pada kartu anggota).
- **Pisahkan Mode Ekspresif vs Operate:**
  - *Persuade / Showcase* (Landing page & panel kiri Auth) memakai `Fraunces` untuk headline editorial dan objek fisik buku/kartu anggota.
  - *Operate* (formulir Login/Register/Forgot, tabel, kontrol interaktif) memakai sans-serif bersih (`Figtree` pada Auth, `Plus Jakarta Sans` pada dashboard internal) tanpa dekorasi berlebihan.
- **Anti AI-Slop:** Tidak memakai blob radial glow, wallpaper dot-matrix, eyebrow pill berkedip (`animate-pulse`), atau *ghost card* (`border + shadow-xl` berlapis di ruang kosong).
- **Kontras & Aksesibilitas:** Minimal WCAG AA di Light maupun Dark Mode, target sentuh mobile minimal `44×44px`, dan input mobile minimal `16px` (`text-base sm:text-sm`) agar tidak memicu auto-zoom iOS Safari.

## 2. Surfaces & Color Tokens
Semua token didefinisikan di `app/globals.css`.

### Brand & Landing (`lib-*`)
- `lib-paper` (`#FFFDF7`): latar utama halaman terang (kertas hangat).
- `lib-stone` (`#F3ECE0`): permukaan sekunder hangat & hover netral.
- `lib-line` (`#E6DEC9`): garis batas hairline yang halus.
- `lib-ink` (`#171B2C`): teks utama & permukaan kontras gelap editorial.
- `lib-cobalt` (`#3730A3`) / `lib-cobalt-bright` (`#4338CA`): warna brand, panel showcase, dan aksi utama.
- `lib-gold` (`#F2A918`): pita pembatas buku & penanda kecil (dipakai hemat).
- `lib-sage` (`#15803D`) & `lib-vermilion` (`#E05A2B`): status semantik ketersediaan & peringatan.

### Auth Split Surface (`--auth-*`)
| Token | Light Mode | Dark Mode | Peran |
| :--- | :--- | :--- | :--- |
| `--auth-showcase-bg` | `#3730A3` | `#1D1B4B` | Panel kiri Solid Brand Cobalt & header strip mobile/tablet |
| `--auth-canvas` | `#FFFDF7` | `#0F1220` | Latar panel kanan (formulir) |
| `--auth-surface` | `#FFFFFF` | `#171C30` | Input, tombol demo, & `ThemeToggle` |
| `--auth-ink` | `#171B2C` | `#F1F3F9` | Teks utama & label form |
| `--auth-muted` | `#59574F` | `#9CA3B8` | Teks pendukung, placeholder, & ikon idle |
| `--auth-accent` | `#3730A3` | `#818CF8` | Link, focus ring, & state aktif |
| `--auth-btn-bg` / `fg` | `#3730A3` / `#FFFFFF` | `#4F46E5` / `#FFFFFF` | Tombol aksi utama (`Masuk`, `Buat akun`) |

> Catatan: Halaman dashboard internal (`app/(user)` & `app/(admin)`) masih memakai token generik `--background`, `--surface`, `--primary` (`#4F46E5` / `#6366F1`) dan `Plus Jakarta Sans` hingga diselaraskan pada iterasi berikutnya.

## 3. Typography
- **Landing & Showcase Headline:** *Fraunces* (`--font-land-display`), bold 700–800, tracking rapat (`-0.025em` s.d. `-0.038em`).
- **Landing & Auth UI / Body:** *Figtree* (`--font-land-body`), 400–700, sentence case untuk label dan tombol.
- **Kode Rak & Nomor Anggota:** *Courier Prime* (`--font-land-index`, `tabular-nums`) khusus data katalog/ID — bukan dekorasi umum.
- **Dashboard Internal (saat ini):** *Plus Jakarta Sans* (`--font-sans`).

## 4. Layout & Responsive Principles
- **Auth Pages (`/login`, `/register`, `/forgot-password`):**
  - *Desktop (`>= 1024px`):* Full-bleed split screen (`lg:grid-cols-12`, kiri sticky Cobalt solid, kanan bersih tanpa floating card).
  - *Tablet (`768px–1023px`):* Strip Cobalt atas dengan logo, kontrol `Beranda` + `ThemeToggle`, dan headline singkat.
  - *Mobile (`375px–767px`):* Strip Cobalt ringkas sehingga form langsung terlihat *above the fold*; semua input `h-12` (`48px`), `text-base` (`16px`), tombol lihat sandi `44×44px`, dan `overflow-x: clip`.
- **Landing Page (`/`):** Scrollytelling multi-babak dengan `Lenis` + CSS custom property engine tanpa per-frame React `setState`.

## 5. Do's and Don'ts
- **DO:** Gunakan token semantik dari `app/globals.css` (`bg-lib-*`, `auth-*`, `bg-surface`, `text-foreground`).
- **DO:** Jaga konsistensi angka produk nyata (`500+ koleksi fisik` di seluruh halaman publik & auth).
- **DO:** Tulis UX copy jujur sesuai perilaku backend aktual (tidak mengklaim pengiriman email bila fitur email belum aktif).
- **DON'T:** Jangan campur ilustrasi latar ramai dengan foto cover buku & kartu UI modern di permukaan auth.
- **DON'T:** Jangan gunakan balok putih ekstrem sebagai tombol utama di dark mode — gunakan Cobalt `#4F46E5` berteks putih.
- **DON'T:** Jangan gunakan tipe data `any`, hard-clip `lg:overflow-hidden` pada form, atau `font-size < 16px` pada input mobile.
