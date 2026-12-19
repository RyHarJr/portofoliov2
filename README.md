# RyHar Portfolio v2

Sebuah **personal portfolio web app** bergaya **Architectural Editorial Studio** yang dibangun dengan **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Motion**, dan **SQLite (`better-sqlite3`)**.

Dirancang agar mudah dikustomisasi oleh siapa saja langsung melalui **Admin Studio (`/admin`)** tanpa harus mengubah kode satu per satu, lengkap dengan **Live GitHub Activity**, **Live Iframe Project Preview**, **Streaming AI Assistant**, **Slide-Out Music Player**, dan **Mini-Game Byte Runner**.

---

## Fitur Utama

### 1. Desain Editorial & Motion Interaktif
- **Architectural Monograph Layout** — Sistem tipografi `Oswald` (display), `Plus Jakarta Sans` (body), dan `IBM Plex Mono` (metadata) dengan kombinasi Light Gallery & Dark Studio Band.
- **Interactive Canvas Brush Portrait** — Efek kuas 60fps berbasis HTML5 Canvas di Hero untuk menyingkap lapisan warna dari potret PNG transparan, lengkap dengan toggle *Mono Ink / Color Art*.
- **Smooth Radial Light / Dark Mode** — Transisi pergantian tema melingkar menggunakan native **View Transitions API** (dengan fallback CSS halus untuk browser lama).
- **Repeatable Scroll Choreography** — Parallax scroll pada Hero dan animasi masuk yang merespons setiap scroll naik maupun turun (penuh dukungan `prefers-reduced-motion`).
- **Mobile & Tablet First Ergonomics** — Navigasi adaptif, tombol aksi minimal `44px`, layout tablet 2 kolom, dan tombol floating **Back to Top (`↑`)** saat berada di bagian bawah halaman.

### 2. Admin Studio CMS (`/admin`)
- Kelola isi **semua 9 section** langsung dari browser (`Hero`, `About`, `Experience`, `Skills & Tools`, `Projects`, `GitHub`, `Playground`, `Contact`, dan `Music Playlist`).
- **Penyimpanan SQLite lokal** (`data/chat.db`) tanpa perlu setup database eksternal — perubahan langsung aktif di halaman utama via `revalidatePath`.
- **Upload File Langsung (Tanpa Rebuild)** — Upload gambar cover/dokumentasi (`.jpg/.png/.webp/.svg`, maks 5 MB), audio (`.mp3/.wav/.ogg/.m4a`, maks 15 MB), dan CV (`.pdf`, maks 10 MB) langsung dari `/admin`. File disimpan di `data/uploads/` dan disajikan dinamis via `/api/uploads/[kind]/[filename]` (termasuk HTTP Range `206` untuk seek audio), sehingga foto/lagu baru langsung tayang di production tanpa `npm run build` ulang.
- **Sinkronisasi Otomatis ke AI Assistant** — Setiap perubahan biodata, pengalaman, proyek, atau kontak di `/admin` otomatis memperbarui konteks jawaban asisten AI.
- **Keamanan Sesi** — Login memakai `ADMIN_PASSWORD` dari `.env` (`timingSafeEqual`), cookie `HttpOnly` bertanda tangan HMAC-SHA256, rate limiter login, validasi `Origin`, serta `noindex` untuk mesin pencari.

### 3. Live Showcase & Fitur Interaktif
- **Experience Gallery & Lightbox** — Setiap pengalaman kerja/organisasi mendukung banyak foto dokumentasi dengan viewer Lightbox (`←` / `→` / `Esc`).
- **Projects 16:9 Live Iframe Preview & Multi-Photo Docs** — Kartu proyek bisa menampilkan website asli secara langsung dalam skala desktop `1280×720` (`16:9`) dengan sinkronisasi tema (`?theme=` & `postMessage`), plus modal detail interaktif & galeri foto dokumentasi tambahan.
- **Live GitHub Activity** — Mengambil data langsung dari GitHub publik (ISR 1 jam) lengkap dengan heatmap kontribusi 53 minggu, tab ganti tahun (`Last Year`, `2026`, `2025`, dst.), longest streak, distribusi bahasa, dan daftar repositori unggulan.
- **Playground: Byte Runner** — Mini-game endless runner 60fps berbasis HTML5 Canvas + efek suara Web Audio API, kontrol keyboard (`Space`/`↑`/`↓`/`P`/`R`) & tombol sentuh mobile, dengan high score tersimpan di `localStorage`.
- **Edge Slide-Out Music Player** — Pemutar lagu yang dapat dibuka dari pinggir kanan (desktop) atau kiri bawah (mobile/tablet), audio tetap berputar meski panel ditutup.
- **Streaming AI Assistant (`Ask AI`)** — Asisten chat streaming dengan Markdown rendering, tombol **Stop** (propagasi `AbortController` ke upstream), dan riwayat percakapan persisten per sesi di SQLite.

---

## Tech Stack

| Kategori | Teknologi |
| :--- | :--- |
| Framework | Next.js 16 (App Router, Turbopack, ISR) |
| Bahasa | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| Animasi | Motion (`motion/react`) |
| Database | SQLite (`better-sqlite3`, WAL mode) |
| Markdown & Email | `react-markdown`, `remark-gfm`, `nodemailer` |

---

## Cara Instalasi & Menjalankan Lokal

### 1. Clone & Install Dependensi

```bash
git clone https://github.com/RyHarJr/portofoliov2.git
cd portofoliov2
npm install
```

### 2. Konfigurasi Environment Variables

Salin file `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Lalu sesuaikan nilai di dalam `.env`:

| Variabel | Wajib | Deskripsi |
| :--- | :---: | :--- |
| `ADMIN_PASSWORD` | Ya (untuk `/admin`) | Password untuk login ke halaman Admin Studio (`/admin`). |
| `ADMIN_SESSION_SECRET` | Opsional | String acak `>= 16` karakter untuk menandatangani cookie sesi admin. |
| `ANTIGRAVITY_BASE_URL` | Ya (untuk Ask AI) | Base URL API AI yang OpenAI-compatible (mis. `https://api.openai.com/v1` atau `https://openrouter.ai/api/v1`). Fallback: `ROUTER_BASE_URL`. |
| `ANTIGRAVITY_API_KEY` | Ya (untuk Ask AI) | API Key / Bearer Token untuk endpoint AI. Fallback: `BRIDGE_TOKEN` atau `ROUTER_APIKEY`. |
| `ANTIGRAVITY_MODEL` | Opsional | ID model AI (mis. `gpt-4o-mini`). Kosongkan jika endpoint menyediakan default model. Fallback: `ROUTER_MODEL`. |
| `ANTIGRAVITY_REASONING_EFFORT` | Opsional | Level reasoning (`none`, `low`, `medium`, `high`, `xhigh`, `max`) jika didukung provider. |
| `GITHUB_TOKEN` | Opsional | Personal Access Token GitHub (read-only) untuk menaikkan batas API dari 60 ke 5.000 req/jam. |
| `EMAIL_USER` & `EMAIL_PASS` | Opsional | Kredensial Gmail App Password jika memakai endpoint `/api/send-email`. |
| `NEXT_PUBLIC_BASE_URL` | Opsional | URL produksi situs untuk SEO canonical, OpenGraph, dan sitemap (mis. `https://domainkamu.com`). |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Opsional | Kode verifikasi Google Search Console. |

> **Penting:** File `.env`, database `/data/*.db`, file CV PDF, audio `.mp3`, dan file hasil upload `/public/images/uploads/*` sudah dimasukkan ke `.gitignore` agar data pribadi dan kredensial tidak pernah ikut ter-push ke GitHub.

### 3. Jalankan Development Server

```bash
npm run dev
```

- Halaman utama: `http://localhost:3000`
- Admin Studio: `http://localhost:3000/admin`

### 4. Build Produksi

```bash
npm run lint
npm run build
npm start
```

---

## Panduan Kustomisasi

### Mengedit Konten Semua Section via `/admin`
1. Pastikan `ADMIN_PASSWORD` sudah diisi di `.env` dan server sudah dijalankan ulang.
2. Buka `/admin`, masukkan password, lalu pilih section yang ingin diedit (`Hero`, `About`, `Experience`, `Skills`, `Projects`, `GitHub`, `Playground`, `Contact`, atau `Music Playlist`).
3. Klik **`Save Section`** (atau tekan `Ctrl+S` / `Cmd+S`) — perubahan langsung tersimpan ke SQLite dan aktif di halaman utama.
4. Gunakan **`Reset Default`** jika ingin mengembalikan sebuah section ke template bawaan.

### Menambahkan File Audio (Music Player)
Karena file lagu berhak cipta tidak disertakan di repository publik:
1. Taruh file audio kamu (`.mp3`, `.wav`, `.ogg`, atau `.m4a`) ke folder `public/audio/`, **atau** unggah langsung lewat **`/admin` → `09 Music Playlist` → `Upload MP3`**.
2. Sesuaikan judul, nama artis, durasi, dan path di `/admin` (atau di `lib/site-content.ts`).

### Mengganti CV & Potret Hero
- **CV PDF**: Taruh file CV kamu di `public/cv.pdf`, lalu pastikan field `CV File Path` di `/admin` → `01 Hero` mengarah ke `/cv.pdf`.
- **Potret Hero**: Gunakan dua file PNG transparan berukuran identik (`1:1`) — satu versi monokrom (`Base Portrait`) dan satu versi warna/grafis (`Color Art Portrait`) — lalu unggah lewat `/admin` → `01 Hero`.

### Sinkronisasi Tema Live Iframe (Opsional untuk Web Proyekmu)
Saat fitur **Live Iframe Preview** aktif pada sebuah proyek, portofolio otomatis mengirim tema aktif lewat query `?theme=light|dark` dan `postMessage({ type: "ryhar-theme", theme })`. Pastikan website target mengizinkan embed dari domain portofoliomu lewat header:

```http
Content-Security-Policy: frame-ancestors 'self' https://domain-portofoliomu.com;
```

---

## Struktur Proyek

```text
├── app/
│   ├── admin/              # Halaman Admin Studio (/admin)
│   ├── api/
│   │   ├── admin/          # Login, logout, session, content CRUD, reset, upload
│   │   ├── chat/           # Streaming AI Assistant + SQLite chat history
│   │   ├── github/         # Proxy cache kontribusi GitHub per tahun
│   │   └── send-email/     # Endpoint kirim email (Nodemailer)
│   ├── hero.tsx            # Hero editorial + canvas brush portrait
│   ├── about.tsx           # Dark band About + count-up metrics + Core Focus
│   ├── experience.tsx      # Career timeline + contact-sheet gallery & Lightbox
│   ├── tech-stack.tsx      # Swiss technical specification matrix
│   ├── project.tsx         # Flagship + case-study monograph + live preview modal
│   ├── github.tsx          # Live GitHub telemetry & contribution heatmap
│   ├── playground.tsx      # Mini arcade section (Byte Runner)
│   ├── contact.tsx         # Dark closing band + channels + map + Ask AI
│   ├── layout.tsx          # Root layout, fonts, theme anti-flash script
│   └── page.tsx            # Server Component pembaca SQLite (ISR 1h)
├── components/
│   ├── admin/              # Form editor visual untuk seluruh 9 section
│   ├── animations/         # ScrollReveal & helper transisi Motion
│   ├── ByteRunnerGame.tsx  # 60fps HTML5 Canvas endless runner
│   ├── ChatModal.tsx       # Modal chat streaming AI
│   ├── GitHubActivityClient.tsx
│   ├── HeroBrushPortrait.tsx
│   ├── MusicDrawer.tsx     # Edge slide-out music player
│   └── ProjectLivePreview.tsx
├── lib/
│   ├── admin-auth.ts       # Password verification & HMAC HttpOnly cookie
│   ├── antigravity.ts      # OpenAI-compatible & bridge client + SSE parser
│   ├── api-security.ts     # Origin check, IP extractor & rate limiter
│   ├── content-store.ts    # SQLite CMS repository (`site_sections`)
│   ├── db.ts               # Koneksi SQLite WAL (`data/chat.db`)
│   ├── github.ts           # Live GitHub profile & contribution parser
│   └── site-content.ts     # Tipe & default konten semua section
└── public/
    ├── audio/              # Letakkan file .mp3/.wav/.ogg/.m4a kamu di sini
    ├── icons/              # Ikon SVG tech stack
    └── images/             # Aset gambar & folder runtime `uploads/`
```

---

## Catatan Deployment (VPS / PM2 / Docker)

- Aplikasi ini menggunakan **SQLite (`better-sqlite3`)** dan penyimpanan media dinamis di folder `data/` (`data/chat.db` & `data/uploads/`). Gunakan hosting dengan **filesystem persisten** (seperti VPS + PM2, Railway Volume, atau Docker bind mount `/app/data`) agar data & file upload tetap awet lintas deploy tanpa perlu rebuild.
- Jika menjalankan di belakang **Nginx**, tambahkan `proxy_buffering off;` pada lokasi `/api/chat` agar streaming AI tampil real-time kata demi kata, serta `client_max_body_size 20M;` untuk mendukung upload media di `/admin`.

---

## Lisensi

Proyek ini bersifat open-source di bawah [MIT License](LICENSE). Silakan gunakan, modifikasi, dan sesuaikan untuk portofolio pribadimu.
