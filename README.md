<div align="center">

<img src="./docs/assets/banner-github.png" alt="DuelMakan Banner — Laper tapi bingung? Adu aja." width="100%" />

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/logo-wordmark-dark.svg" />
  <img src="./docs/assets/logo-wordmark-light.svg" alt="DuelMakan" width="260" />
</picture>

**Adu Menu, Langsung Makan.**  
Aplikasi web turnamen sistem gugur (*knockout*) 1 lawan 1 yang membantu kamu memutuskan mau makan apa secara cepat, ringan, dan menyenangkan — lengkap dengan filter cerdas, mode Anti-Bosan 48 jam, foto menu, dan rekomendasi makanan berbasis AI.

<br />

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![Material 3](https://img.shields.io/badge/UI-Material_3-146c2e?style=flat-square)
![Tanpa Login](https://img.shields.io/badge/Auth-Tanpa_Login-c5f2cb?style=flat-square&labelColor=0f5222)

[Fitur Utama](#-fitur-utama) •
[Pratinjau](#-pratinjau-aplikasi) •
[Aset Brand](#-aset-brand--promosi) •
[Teknologi](#-teknologi) •
[Mulai Cepat](#-mulai-cepat) •
[Struktur Proyek](#-struktur-proyek)

</div>

---

## 💡 Tentang DuelMakan

Hampir setiap hari pertanyaan paling sulit bukanlah *"masalah kerjaan"*, tapi **"hari ini mau makan apa?"**. Scroll daftar menu panjang sering malah bikin makin bingung.

**DuelMakan** menyederhanakan pilihan itu menjadi permainan eliminasi cepat **1 lawan 1**:
1. Tentukan filter sesuai kondisi (budget, kuah/kering, akses, dan riwayat Anti-Bosan).
2. Klik **Mulai Duel** — dua menu diadu sekaligus hingga tersisa satu juara hari ini.
3. Simpan pilihan dengan **Gas Makan Ini** (otomatis masuk masa tunggu Anti-Bosan 48 jam), buka Maps, salin hasil untuk dibagikan ke teman, atau klik **Warung Tutup? Ulangi** kalau warung tujuan ternyata tutup.

Data menu dan tema tersimpan lokal di browser (`localStorage`), tanpa perlu registrasi atau login.

---

## ✨ Fitur Utama

- **Slideshow Banner Hero & Desain Material 3 Segar**  
  Tampilan berbasis **Google Material 3** dengan palet hijau basil segar, putih bersih, dan aksen merah tomat yang menggugah selera, mendukung **mode Terang & Gelap** yang tersimpan otomatis.
- **Filter Cepat Pra-Duel & Penghitung Real-Time**  
  Saring kandidat menu berdasarkan **Budget** (`Bebas`, `< 20rb`, `20–35rb`), **Tipe** (`Bebas`, `Kuah`, `Kering`), dan **Akses** (`Bebas`, `Jalan kaki`, `Naik motor`, `Pesan online`).
- **Toggle Anti-Bosan (48 Jam)**  
  Secara otomatis menyembunyikan menu yang sudah dipilih lewat tombol **Gas Makan Ini** dalam 2 hari terakhir agar menu harian lebih bervariasi.
- **Arena Duel 1 vs 1 + Shortcut Keyboard**  
  Turnamen *knockout* menggunakan pengacakan **Fisher-Yates**, dukungan *bye* otomatis untuk jumlah kandidat ganjil, progress bar ronde, nama babak (`Ronde N`, `Semifinal`, `Final`), dan kontrol keyboard:
  - `←` — Pilih menu kiri
  - `→` — Pilih menu kanan
  - `Esc` — Batalkan duel & kembali ke filter
- **Layar Juara Lengkap & Aksi Darurat**  
  Menampilkan jalur kemenangan (lawan yang dikalahkan), tombol **Gas Makan Ini**, **Buka Maps** (bila tautan tersedia), **Salin Hasil** ke clipboard, serta **Warung Tutup? Ulangi** yang melewati menu tersebut selama sesi aktif.
- **Saran AI (Rekomendasi Berdasarkan Mood)**  
  Ketik suasana hati, cuaca, atau selera makanmu (atau pilih prompt cepat), lalu asisten AI akan memilihkan menu paling pas dari daftarmu **plus** memberikan 1 ide makanan Indonesia baru yang bisa langsung ditambahkan ke daftar.
- **Foto Makanan & Pengelola Menu (CRUD)**  
  Dilengkapi **14 menu Indonesia bawaan** (6 menu favorit memiliki foto editorial bawaan, dan menu lainnya menampilkan kartu ilustrasi warna segar serta mendukung tautan foto kustom). Tambah, edit, hapus, reset riwayat makan, atau kembalikan ke 14 menu awal kapan saja.

---

## 📸 Pratinjau Aplikasi

### Desktop — Pengaturan & Filter (Mode Terang)
<img src="./docs/assets/preview-setup-light.png" alt="Layar Pengaturan DuelMakan Mode Terang" width="100%" />

<br />

<table>
  <tr>
    <td width="68%" valign="top">
      <strong>Arena Duel 1 vs 1 (Mode Gelap)</strong><br /><br />
      <img src="./docs/assets/preview-arena-dark.png" alt="Arena Duel DuelMakan Mode Gelap" width="100%" />
    </td>
    <td width="32%" valign="top">
      <strong>Tampilan Ponsel (Responsif)</strong><br /><br />
      <img src="./docs/assets/preview-mobile.png" alt="Tampilan Ponsel DuelMakan" width="100%" />
    </td>
  </tr>
</table>

---

## 🎨 Aset Brand & Promosi

Seluruh aset visual promosi siap digunakan untuk halaman GitHub, pratinjau media sosial (*OpenGraph*), maupun dokumentasi:

| Aset | Lokasi | Keterangan |
| :--- | :--- | :--- |
| **Logo Utama (SVG Light)** | `docs/assets/logo.svg` & `public/logo.svg` | Ikon persis seperti pada *top bar* (`#c5f2cb` / `#002109`) |
| **Logo Utama (SVG Dark)** | `docs/assets/logo-dark.svg` | Varian mode gelap (`#0f5222` / `#c5f2cb`) |
| **Logo Lockup (Light/Dark)** | `docs/assets/logo-wordmark-light.svg` / `logo-wordmark-dark.svg` | Logo horizontal ikon + wordmark `DuelMakan` |
| **Logo PNG (512×512)** | `docs/assets/logo.png` | Raster transparan resolusi tinggi |
| **Favicon** | `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png` | Ikon tab browser (SVG + multi-res ICO 16/32/48px + Apple Touch Icon 180px) |
| **Banner GitHub (1280×640)** | `docs/assets/banner-github.png` | Banner header halaman repo GitHub |
| **Social / OpenGraph Card (1200×630)** | `docs/assets/og-preview.png` & `public/og-image.png` | Gambar pratinjau tautan (WhatsApp, X, Discord, LinkedIn) |
| **Pratinjau Aplikasi** | `docs/assets/preview-*.png` | Tangkapan layar langsung desktop (terang/gelap) dan ponsel |

<div align="center">
  <br />
  <img src="./docs/assets/og-preview.png" alt="Social Preview Card DuelMakan" width="72%" />
  <p><sub>Pratinjau kartu OpenGraph (1200×630) yang otomatis terpasang pada metadata aplikasi.</sub></p>
</div>

### Palet Warna Brand

| Token | Mode Terang | Mode Gelap | Penggunaan |
| :--- | :---: | :---: | :--- |
| **Primary (Basil Green)** | `#146c2e` | `#8bd996` | Tombol utama, progres, indikator aktif |
| **Primary Container** | `#c5f2cb` | `#0f5222` | Latar logo *top bar* & aksen terpilih |
| **Tertiary (Ripe Tomato)** | `#bf3628` | `#ffb4a8` | Lencana `VS` & aksen penting |
| **Surface** | `#fafdfa` | `#101511` | Kanvas latar belakang utama |

---

## 🛠️ Teknologi

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router, standalone output)
- **Library UI:** [React 19](https://react.dev/) & [TypeScript 5.9](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) dengan token warna Material 3
- **Animasi:** [Motion](https://motion.dev/) (`motion/react`)
- **Ikon & Tipografi:** [Lucide React](https://lucide.dev/), Google Fonts (`Outfit` & `Plus Jakarta Sans`)
- **AI Endpoint (Opsional):** `@google/genai` (server-side Route Handler `/api/ai-recommend`)
- **Penyimpanan Lokal:** `localStorage` dengan 2 key utama:
  - `duelmakan_menus_v1` — daftar menu tersimpan milik pengguna
  - `duelmakan_theme_v1` — preferensi tema (`"light"` atau `"dark"`)

---

## 🚀 Mulai Cepat

### 1. Prasyarat
- **Node.js** versi 18+ (disarankan 20 LTS)
- **npm** (atau package manager kompatibel)

### 2. Instalasi

```bash
git clone <url-repositori-kamu>
cd duelmakan
npm install
```

### 3. Konfigurasi Environment (Opsional untuk Fitur Saran AI)

Salin `.env.example` menjadi `.env.local` bila ingin mengaktifkan fitur **Saran AI**:

```bash
cp .env.example .env.local
```

Isi variabel berikut:

```env
GEMINI_API_KEY="api_key_gemini_kamu"
APP_URL="http://localhost:3000"
```

> **Catatan:** Seluruh fitur utama (filter, Anti-Bosan, arena duel 1v1, layar juara, CRUD menu, tema terang/gelap) tetap berjalan penuh 100% di sisi klien meskipun `GEMINI_API_KEY` belum diisi.

### 4. Jalankan Server Pengembangan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

### 5. Build Produksi & Pengujian

```bash
# Build produksi (output di .next/, terpisah dari .next-dev/)
npm run build

# Jalankan build produksi
npm run start

# Jalankan unit test logika turnamen & format
npx tsx --test src/utils/tournament.test.ts

# Jalankan linter
npm run lint
```

---

## 📁 Struktur Proyek

```text
├── app/
│   ├── api/ai-recommend/route.ts  # Route Handler server-side untuk fitur Saran AI
│   ├── apple-icon.png             # Apple Touch Icon (180×180)
│   ├── favicon.ico                # Favicon multi-resolusi (16/32/48px)
│   ├── globals.css                # Token warna Material 3 (Terang & Gelap) + Tailwind v4
│   ├── icon.svg                   # Favicon vektor presisi sesuai logo top bar
│   ├── layout.tsx                 # Metadata SEO, OpenGraph, font & skrip tema anti-FOUC
│   ├── not-found.tsx              # Halaman 404 kustom Bahasa Indonesia
│   └── page.tsx                   # Entry point aplikasi
├── docs/assets/                   # Logo, banner GitHub, OG card, dan tangkapan layar README
├── public/
│   ├── images/                    # 6 foto makanan Indonesia bawaan
│   ├── logo.svg                   # Logo vektor brand
│   └── og-image.png               # Gambar pratinjau OpenGraph (1200×630)
├── src/
│   ├── components/
│   │   ├── AiRecommendModal.tsx   # Dialog rekomendasi AI berdasarkan suasana hati
│   │   ├── ArenaView.tsx          # Arena duel 1 lawan 1 + shortcut keyboard
│   │   ├── DuelMakanApp.tsx       # Orkestrator state, layar & toast/snackbar
│   │   ├── FoodImage.tsx          # Gambar makanan dengan fallback warna kuliner segar
│   │   ├── HeroBannerSlideshow.tsx# Slideshow foto makanan di belakang teks hero
│   │   ├── MenuManagerModal.tsx   # Modal CRUD menu & reset ke data awal
│   │   ├── SetupView.tsx          # Layar filter pra-duel & pratinjau menu favorit
│   │   ├── ThemeToggle.tsx        # Sakelar tema Terang / Gelap
│   │   └── WinnerView.tsx         # Layar juara, jalur kemenangan & aksi darurat
│   ├── data/
│   │   └── seedMenus.ts           # 14 menu Indonesia bawaan + pemetaan foto awal
│   ├── lib/
│   │   └── gemini.ts              # Singleton klien Gemini server-side
│   ├── types/
│   │   └── index.ts               # Definisi tipe TypeScript
│   └── utils/
│       ├── format.ts              # Validasi URL, format label & ringkasan bagikan
│       ├── storage.ts             # Helper baca/tulis localStorage yang aman
│       ├── tournament.ts          # Filter, Anti-Bosan, Fisher-Yates shuffle & logika bye
│       └── tournament.test.ts     # Unit test logika turnamen & helper
├── next.config.ts                 # Isolasi distDir dev (.next-dev) & prod (.next)
└── README.md                      # Dokumentasi lengkap repositori GitHub
```

---

## 🍽️ Daftar 14 Menu Bawaan

1. **Nasi Goreng Tek-Tek** · Hemat · Kering · Jalan kaki *(dengan foto)*
2. **Ayam Geprek** · Hemat · Kering · Jalan kaki *(dengan foto)*
3. **Soto Ayam** · Hemat · Kuah · Jalan kaki *(dengan foto)*
4. **Mie Ayam Bakso** · Hemat · Kuah · Jalan kaki
5. **Pecel Lele** · Hemat · Kering · Naik motor
6. **Seblak** · Hemat · Kuah · Pesan online
7. **Nasi Padang** · Menengah · Kering · Naik motor *(dengan foto)*
8. **Bakso Urat** · Menengah · Kuah · Naik motor *(dengan foto)*
9. **Sate Ayam Madura** · Menengah · Kering · Naik motor
10. **Mie Tek-Tek Kuah** · Menengah · Kuah · Pesan online
11. **Chicken Katsu Rice Bowl** · Menengah · Kering · Pesan online
12. **Rawon** · Menengah · Kuah · Naik motor
13. **Ramen Pedas** · Bebas · Kuah · Pesan online *(dengan foto)*
14. **Ayam Bakar Madu** · Bebas · Kering · Naik motor

---

## 📄 Lisensi

Proyek ini bebas dikembangkan dan dimodifikasi sesuai kebutuhan personal maupun tim. Selamat bermain — dan selamat makan! 🍲
