# Goodvilla Frontend

Frontend web untuk **Goodvilla** — situs vitrina dan sistem reservasi villa yang dibangun dengan Vue 3, TypeScript, dan Vite. Menawarkan pengalaman pengguna yang responsif, cepat, dan modern dengan dukungan SEO penuh.

## 🎯 Fitur Utama

- **Responsive Design** — Tampil sempurna di desktop, tablet, dan mobile
- **Progressive Web App (PWA)** — Siap untuk offline dan installasi home screen
- **SEO Optimized** — Meta tags dinamis via `@unhead/vue`
- **Smooth Animations** — Animasi halus dengan `animejs` dan `AnimateOnScroll` dari PrimeVue
- **TypeScript** — Type safety untuk development yang lebih aman
- **State Management** — Pinia untuk manajemen state yang scalable
- **UI Components** — PrimeVue dengan tema Aura yang elegan

## 📦 Tech Stack

- **Vue 3** — Progressive JavaScript framework (`<script setup>` syntax)
- **TypeScript** — Type-safe development
- **Vite 8** — Lightning-fast build tool & dev server
- **Tailwind CSS v4** — Utility-first CSS via `@tailwindcss/vite`
- **PrimeVue 4** — Rich component library dengan tema **Aura**
- **Vue Router 5** — Client-side routing (history mode)
- **Pinia** — State management untuk Vue 3
- **@unhead/vue** — Head meta tags management & SEO
- **Lucide Vue** — Ikon modern dan konsisten
- **Animejs** — Animation library untuk efek smooth
- **Ky** — Lightweight HTTP client untuk API calls
- **Zod** — TypeScript-first schema validation

## 📋 Prasyarat

- **Node.js** — LTS terbaru (v18+)
- **pnpm** — Package manager yang efficient (v10+)
  
```bash
# Install pnpm jika belum
npm install -g pnpm@10
```

## 🚀 Quick Start

1. **Clone Repository**
   ```bash
   git clone <repo-url>
   cd frontend
   ```

2. **Install Dependencies**
   ```bash
   pnpm install
   ```

3. **Setup Environment**
   ```bash
   cp .env.example .env
   # Edit .env dan sesuaikan nilai-nilainya
   ```

4. **Jalankan Dev Server**
   ```bash
   pnpm dev
   ```
   Akses aplikasi di `http://localhost:3031`

## 🛠️ Skrip yang Tersedia

| Perintah              | Keterangan                                          |
| -------------------- | --------------------------------------------------- |
| `pnpm dev`           | Jalankan dev server dengan hot reload (port 3031)  |
| `pnpm build`         | Type-check & build untuk produksi                  |
| `pnpm preview`       | Preview hasil build secara lokal                   |
| `pnpm lint` (jika)   | Jalankan linter (jika tersedia)                    |

## 🔐 Environment Variables

Copy `.env.example` ke `.env` dan isi variabel berikut:

| Variabel             | Default | Keterangan                                    |
| -------------------- | ------- | --------------------------------------------- |
| `VITE_BACKEND_URL`   | -       | Base URL untuk API backend (contoh: `http://localhost:3000`) |

> **⚠️ Penting:** Semua variabel yang diakses di browser harus diawali dengan `VITE_`. Variabel tanpa prefix akan diabaikan oleh Vite.

## 📁 Struktur Proyek

```
frontend/
├── public/                          # Aset statis (favicon, manifest, dll.)
│   ├── favicon.png
│   └── manifest.json
├── src/
│   ├── assets/                      # Gambar, video, dan media statis
│   │   ├── images/
│   │   │   └── minihouse.png
│   │   └── ...
│   ├── components/                  # Reusable Vue components
│   │   ├── Navbar.vue
│   │   ├── Footer.vue
│   │   ├── HolidayCta.vue
│   │   └── ...
│   ├── views/                       # Page components (route-based)
│   │   ├── Homepage/
│   │   │   └── HomePage.vue
│   │   ├── ContacUs/                # Contact Us page
│   │   ├── DetailVilla/             # Villa detail page
│   │   ├── VillaPageList/           # Villa list page
│   │   └── ErrorPage.vue            # 404 fallback
│   ├── router/
│   │   └── index.ts                 # Vue Router konfigurasi
│   ├── stores/                      # Pinia stores (jika ada)
│   ├── App.vue                      # Root component
│   ├── main.ts                      # Entry point aplikasi
│   ├── style.css                    # Global styles
│   └── env.d.ts                     # TypeScript type definitions
├── index.html                       # HTML template utama
├── vite.config.ts                   # Vite configuration
├── tsconfig.json                    # TypeScript configuration
├── package.json
├── pnpm-lock.yaml
└── .env.example                     # Template environment variables
```

## 🗺️ Routing

| Route              | Component           | Keterangan                    |
| ------------------ | ------------------- | ----------------------------- |
| `/`                | `HomePage`          | Landing page utama            |
| `/contact`         | `ContactUs`         | Halaman kontak                |
| `/villa/:id`       | `DetailVilla`       | Detail villa berdasarkan ID   |
| `/villas`          | `VillaPageList`     | Daftar semua villa            |
| `*` (catch-all)    | `ErrorPage`         | Fallback 404                  |

## 💻 Development

### Best Practices

1. **Components** — Gunakan `<script setup>` dan composition API
2. **Styling** — Prioritaskan Tailwind CSS, hindari inline styles
3. **Type Safety** — Selalu define types untuk props dan emits
4. **API Calls** — Gunakan `ky` client yang sudah dikonfigurasi
5. **Validation** — Gunakan Zod untuk validasi data dari backend
6. **State** — Gunakan Pinia untuk global state yang shared

### File Naming Convention

- **Components** — PascalCase: `MyComponent.vue`
- **Views** — PascalCase: `HomePage.vue`
- **Scripts/Utilities** — camelCase: `useFormatter.ts`
- **Stores** — camelCase: `userStore.ts`
- **Assets** — kebab-case: `villa-image.png`

## 🏗️ Build & Deployment

### Production Build

```bash
pnpm build
```

Output akan tersimpan di folder `dist/` siap untuk deployment.

### Type Checking

Build otomatis melakukan type-checking dengan `vue-tsc`. Untuk manual check:

```bash
vue-tsc --noEmit
```

## 📖 Catatan Penting

- **Dev Server Port** — Default port adalah `3031` (lihat `vite.config.ts`)
- **Favicon** — Diambil dari `public/favicon.png`
- **Base URL** — Pastikan `VITE_BACKEND_URL` mengarah ke API backend yang benar
- **Browser Support** — Mendukung browser modern (Chrome, Firefox, Safari, Edge)
- **Performance** — Build produksi ter-optimize dengan code splitting dan tree-shaking

## 🔗 Backend

Proyek ini tergantung pada backend API. Backend terletak di `../backend/`.

Dokumentasi backend: Lihat `../backend/README.md`

## 🔗 Backend & API

Backend terletak di `../backend/`. Lihat `../backend/README.md` untuk dokumentasi.

Gunakan `ky` untuk API calls dan `zod` untuk validasi response.

## 💻 Development Tips

- Gunakan `<script setup>` + Composition API
- Prioritaskan Tailwind CSS untuk styling
- Selalu define types untuk props/emits
- Gunakan Pinia untuk global state
- PrimeVue components tersedia di `primevue`

## 🚨 Quick Troubleshooting

| Masalah | Solusi |
| --- | --- |
| Port 3031 sudah digunakan | `pnpm dev -- --port 3032` |
| Backend tidak terhubung | Cek `.env` dan pastikan backend running |
| Hot reload tidak bekerja | Restart dev server |
| Build gagal | `pnpm install --force && pnpm build` |

## 📚 Resources

- [Vue 3](https://vuejs.org/) • [Vite](https://vitejs.dev/) • [Tailwind](https://tailwindcss.com/) • [PrimeVue](https://primevue.org/) • [Pinia](https://pinia.vuejs.org/)

## 📝 License

[Tentukan license di sini]

## 👥 Kontributor

Built with ❤️ for Goodvilla
