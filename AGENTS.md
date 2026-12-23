<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# Lexora Engineering & Design Rules

## 1. Skills & Anti-AI-Slop Discipline
- **Selalu baca skills relevan di `.agents/skills/` sebagai fondasi, bukan belenggu:** Gunakan `impeccable`, `frontend-design`, `scrollytelling-design`, `ui-ux-pro-max`, dan `codebase-design` sebagai kompas kualitas — lalu optimalkan potensi kreatif penuh layaknya Principal UI/UX Designer.
- **Berani merancang komposisi kelas dunia:** Jangan terlalu defensif menghindari dekorasi hingga membuat kanvas terasa polos, datar, atau kosong tak seimbang. Ambil inspirasi dari produk terbaik dunia (editorial, literasi, maupun SaaS modern) — gunakan kedalaman permukaan, proporsi konten-ruang kosong yang matang, aset nyata, dan transisi halaman yang halus selama tetap fungsional, cepat, dan *crafted*.
- **Resolusi konflik antar skills:** Jika ada aturan skills atau dokumen (`DESIGN.md` vs kode terbaru) yang bertabrakan, ambil keputusan terbaik berdasarkan konteks permukaan (*Persuade* vs *Operate*), konsistensi identitas visual yang sudah berjalan, dan kenyamanan pengguna akhir — jelaskan pilihan tersebut secara singkat dan jujur bila diminta analisis.
- **Tolak tegas template AI Slop:** Hindari wallpaper blob/gradient glow murahan, pola dot-matrix dekoratif, eyebrow pill berkedip (`animate-pulse`), *ghost card* (`border + shadow-xl` berlapis di ruang kosong), nested card soup, monospace sebagai hiasan, dan palet warna yang tidak menyatu antara Light & Dark Mode.
- **Ikuti `DESIGN.md` dan `app/globals.css`:** Gunakan token semantik canonical; jangan menabur warna hex arbitrer di JSX.

## 2. Execution Quality & Precision
- Ketika pengguna meminta **analisis/konfirmasi**, jangan mengubah kode sebelum mendapat persetujuan.
- Ketika pengguna menyuruh **eksekusi**, implementasikan dengan sangat teliti, menyeluruh, dan standar produksi:
  - Periksa dampak lintas file, state error/loading/empty/success, responsivitas desktop (`1440×900` & laptop pendek `1366×650`), tablet (`768×1024`), mobile (`375×667`), dan konsistensi Light/Dark Mode.
  - Verifikasi hasil perubahan (typecheck, ESLint, serta pengujian visual/interaktif di browser untuk perubahan UI) sebelum menyatakan selesai.
  - Hapus file yatim yang sudah tidak direferensikan (dengan konfirmasi atau sesuai permintaan pengguna).

## 3. TypeScript, Next.js App Router & Tailwind CSS v4 Best Practices
- **TypeScript ketat:** Tidak boleh memakai `any`; gunakan tipe domain dari `types/`, inferensi skema `zod`, dan narrow handling (`unknown` + type guard) di blok `catch`.
- **Next.js App Router:**
  - Prioritaskan **Server Components** secara default; tambahkan `'use client'` hanya pada daun komponen yang butuh interaktivitas/state/browser API.
  - Ekspor `metadata` yang spesifik pada setiap route halaman (dipisah dari form client component bila perlu).
  - Gunakan `<Image>` dari `next/image` dengan `sizes` akurat dan parent berposisi `relative`/`absolute`/`fixed` (jangan langsung di dalam `position: sticky`).
  - Jaga `useWatch` (bukan `watch()`) pada `react-hook-form` agar kompatibel dengan React Compiler tanpa warning.
- **Tailwind CSS v4:** Gunakan utility canonical dan CSS custom properties di `@theme` / `:root` / `.dark`. Utamakan `min-h-dvh`, `overflow-x: clip`, dan class yang mudah dibaca.
- **Aksesibilitas & Mobile UX wajib:**
  - Setiap kontrol form wajib memiliki `htmlFor`/`id`, `autoComplete`, `inputMode`, `enterKeyHint`, `noValidate` (saat memakai validasi kustom Zod), `aria-invalid`, `aria-describedby`, dan `role="alert"` pada error banner.
  - Input mobile wajib `text-base sm:text-sm` (`>= 16px` di mobile untuk mencegah auto-zoom iOS Safari).
  - Target sentuh interaktif mobile/tablet minimal `44×44px` (`h-11`/`w-11` atau lebih).
  - Hormati `prefers-reduced-motion` pada animasi dan efek pointer.

## 4. Clean Repository Structure & Naming Conventions
- **Folder & rute konsisten:**
  - `app/(auth)/`, `app/(user)/`, `app/(admin)/` mengikuti konvensi route group Next.js dengan URL bersih, lowercase, kebab-case (`/login`, `/register`, `/forgot-password`, `/catalog/[id]`, `/admin/loans/[id]`).
  - `components/<domain>/` dikelompokkan berdasarkan fitur (`auth/`, `books/`, `landing/`, `layout/`, `shared/`, dll.), satu tanggung jawab jelas per komponen agar mudah dipakai ulang (*reusable*).
  - `lib/` untuk logic non-UI (`auth/`, `db/`, `validations/`, `services/`, `hooks/`, `scroll/`).
- **Penamaan:**
  - Komponen React & tipe: `PascalCase` (`AuthShell.tsx`, `LoginForm.tsx`).
  - Hook, utility, route API, dan skema validasi: `kebab-case` / `camelCase` yang konsisten (`use-stage.ts`, `auth.schema.ts`).
- **Modularitas:** Jangan mencampur logic fetch/validasi kompleks, komponen UI besar, dan markup statis dalam satu file; pecah secara wajar saat meningkatkan keterbacaan dan reusabilitas.

## 5. Security-First Production Standards
- **Validasi server-side wajib:** Semua mutasi di `app/api/**` dan `app/actions/**` wajib memvalidasi input dan parameter UUID menggunakan skema `zod` di server (jangan percaya validasi client saja).
- **Anti SQL Injection & Proyeksi Kolom Aman:**
  - Selalu gunakan parameterized tagged template `sql` / `queryRows<T>` (Neon); dilarang menyusun string SQL lewat concatenation/interpolasi mentah.
  - **Dilarang `SELECT *` atau `row_to_json(p.*)` pada tabel `profiles`:** selalu proyeksi kolom aman secara eksplisit agar `password_hash` tidak pernah bocor ke RSC payload atau response client.
  - Gunakan klaim atomik (`UPDATE ... WHERE status = ... RETURNING`) dan query batch (`ANY(...)` / `Promise.all`) alih-alih `await` dalam loop (`S9382`) untuk mencegah race condition stok & denda ganda.
  - Jangan kembalikan `err.message` database mentah ke client; selalu gunakan `toSafeActionError()` dari `lib/db/errors.ts`.
- **Autentikasi, Otorisasi & Anti-IDOR Ketat:**
  - Gunakan helper `requireAuth()` / `requireAdmin()` dari `lib/auth` untuk setiap Server Action dan verifikasi kepemilikan (`user_id = user.id`) di setiap halaman detail (`[id]`) untuk mencegah IDOR.
  - Cookie sesi wajib bertanda tangan kriptografis (`signSessionToken` / `verifySessionToken` HMAC-SHA256 dengan `SESSION_SECRET` >= 32 karakter, *fail-closed* di production), `httpOnly: true`, `sameSite: 'lax'`, dan `secure: true` di production.
  - Hash password selalu via `pgcrypto crypt(..., gen_salt('bf'))` — dilarang keras menambahkan fallback perbandingan plaintext atau backdoor akun demo hardcoded di production (`typescript:S2068`). Mode demo hanya boleh aktif di non-production melalui env var.
  - Endpoint cron (`/api/cron/*`) wajib *fail-closed* memakai `verifyCronAuthorization()` (`timingSafeEqual`).
  - Generator kode keamanan/pickup wajib memakai `crypto.randomInt`, bukan `Math.random()`.
- **Anti XSS, Open Redirect & UX Jujur:**
  - Jangan memakai `dangerouslySetInnerHTML` untuk input pengguna; validasi URL gambar hanya menerima path `/covers/...` atau HTTPS dari host tepercaya.
  - Validasi `redirectTo` menolak `//`, `\`, dan karakter kontrol.
  - Bersihkan state sensitif client (mis. keranjang Zustand) saat logout.
  - Jangan membuat pesan UI yang menyesatkan terhadap status keamanan/backend (mis. mengklaim email terkirim padahal sistem email belum aktif).

## 6. Code Quality, SonarQube & Verification Discipline
- **Standar SonarQube wajib bersih pada kode baru/diubah:**
  - Bungkus props komponen/page/layout dengan `Readonly<...>` (`typescript:S6759`).
  - Jaga kompleksitas kognitif fungsi <= 15 (`typescript:S3776`); pecah sub-komponen atau fungsi helper daripada menumpuk nested ternary (`typescript:S3358`).
  - Gunakan optional chaining (`?.`), `React.SyntheticEvent` / `SubmitEvent` (bukan `React.FormEvent` yang deprecated), `<output>` untuk status non-alert (`S6819`), `<button>`/`<dialog>` native untuk elemen interaktif (`S6848`/`S1082`), dan `@media (prefers-reduced-motion: reduce)` pada `@keyframes` (`css:S9440`).
  - Hindari `confirm()`/`alert()` native browser — selalu pakai `ConfirmDialog` dan `AlertBanner` dari `components/shared/`.
  - Gunakan satu sumber kebenaran untuk konstanta aturan sirkulasi (`lib/constants/circulation.ts`), navigasi (`lib/navigation.ts`), dan hooks (`lib/hooks/`).
- **Verifikasi wajib sebelum selesai:** Jalankan `npx tsc --noEmit`, `npm run lint`, dan `npm run build` (serta inspeksi SonarQube & uji browser untuk perubahan UI) dan pastikan **0 error** tanpa merusak workflow yang sudah berjalan.
