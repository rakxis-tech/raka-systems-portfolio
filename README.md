# Raka — Systems & Build

Portofolio rekayasa perangkat lunak dan arsitektur sistem milik **Raka Indrabrata Setiawan** dengan gaya *Swiss-Technical Editorial* × *Precision Instrument UI*.

## Fitur Utama

- **Single-Page Narrative Scroll (`/`)**: Navigasi *floating island* dengan *scroll-spy*, *Kinetic Telemetry Orb*, visualisasi *Execution Gap* (Canvas 2D), *Anti-Slop Manifesto*, *4-Step Engineering Method* (`FIG. 1`–`FIG. 4`), *Live Project Showcase*, *Engineering Guardrails Bento*, dan *Interactive Dot-Matrix Footer* (`RAKA`).
- **Project Case Studies (`/projects/[slug]`)**: Lembar spesifikasi teknis (*spec sheet*), pratinjau langsung situs produksi, daftar isi (*sticky TOC*), dan navigasi antar proyek.
- **Single Source of Truth (`content/portfolio.json`)**: Validasi skema ketat berbasis Zod (`pnpm validate:content`) pada waktu *build*, API Admin, dan CLI.
- **GitHub-Backed Admin Panel (`/admin`)**: Autentikasi *bcrypt* + sesi JWT `HttpOnly`, kontrol CRUD proyek, pengurutan ulang (*reorder*), serta *optimistic locking* via SHA GitHub Contents API.

## Pengembangan Lokal

```bash
pnpm install
cp .env.example .env.local
pnpm validate:content
pnpm dev
```

## Skrip

- `pnpm dev` — Menjalankan server pengembangan Next.js (Turbopack)
- `pnpm validate:content` — Memvalidasi `content/portfolio.json` terhadap skema Zod
- `pnpm lint` — Menjalankan ESLint
- `pnpm typecheck` — Menjalankan pemeriksaan tipe TypeScript
- `pnpm build` — Validasi konten + *production build*
