# KartingX — Migration Plan to Astro (Minimal Output Blueprint)

> **Status**: Implementation Blueprint (plan only — no application files modified yet)
> **Source Stack**: Next.js `16.4.3` (`output: 'export'`, `out/`), React `19.3.1`, Tailwind CSS v4 + `tw-animate-css` + shadcn/ui (`@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge`, unused `lucide-react`), `embla-carousel-react` + `embla-carousel-autoplay`, `next-image-export-optimizer` (via `.npmrc` `legacy-peer-deps=true`), `serve`, ESLint 10, Prettier (`25` packages: `12` deps + `13` devDeps)
> **Target Stack**: **Astro static SSG (`dist/`)**, **1 total dependency (`astro` only, 0 `devDependencies`)**, plain semantic CSS, 1 shared zero-dependency vanilla JS carousel (`Carousel.astro`), self-hosted `Inter` variable `.woff2` (`cyrillic` + `latin`), `nginx:alpine` Docker production image, existing VPS GitHub Actions deploy unchanged

---

## 1. Executive Summary

| Dimension | Before (Next.js) | After (Astro) |
| --- | --- | --- |
| `package.json` packages | 25 (`12` deps + `13` devDeps) + `.npmrc` workaround | **1 (`astro` only; 0 `devDependencies`)** |
| Client JS shipped | React runtime + Embla Carousel + autoplay plugin | **~1.5 KB shared vanilla JS** for `Carousel.astro` only |
| Styling | Tailwind CSS v4 + 110+ unused shadcn tokens | **Plain semantic CSS** (~15 `:root` tokens + component CSS) |
| Image optimization | `next-image-export-optimizer` (252 committed `.WEBP` files) | **Built-in `astro:assets` (`sharp`)** -> WebP at build time |
| Fonts | `next/font/google` (`Inter` `latin` only) | **Self-hosted `Inter` `.woff2`** (`cyrillic` + `latin`, `optional`) |
| `public/` payload | 283 files (~21 MB incl. archive, video, `.excalidraw`) | **<100 KB** (`favicon.svg`, `robots.txt`, `fonts/*.woff2`) |
| Docker production stage | `node:24.13.1-bookworm-slim` + `node_modules` + `serve` | **`nginx:alpine`** serving static `dist/` only (~50 MB total) |

---

## 2. Core Principles & Defect Fixes

1. **Single Dependency**: Keep only `"astro"` in `package.json` `dependencies`; remove `.npmrc`, Tailwind, shadcn/ui, Embla, `serve`, ESLint, and Prettier wrappers.
2. **Minimal Code & Semantic CSS**: Replace ~298 lines of shadcn `ui/button.tsx` + `ui/carousel.tsx` + `lib/utils.ts` with one `Carousel.astro` (~90 lines) and ~15 `:root` CSS tokens (`--bg`, `--fg`, `--primary: #1cadb0`, `--primary-fg`, `--muted`, `--muted-fg`, `--border`, `--radius`).
3. **Single Source of Truth (`src/data/site.ts`)**: Centralize metadata, nav links, contact details, 3 `DRIVERS`, and 10 `GALLERY` items using static `ImageMetadata` imports.
4. **Fix Existing Defects During Migration**:
   - `<html lang="en">` -> `<html lang="uk">` (page copy is Ukrainian).
   - Add `cyrillic` `Inter` subset (previous `subsets: ['latin']` forced system font fallback on Ukrainian text).
   - Replace `metadataBase: https://localhost`, missing favicon, and 50 lines of commented `Alpen Krokus` boilerplate in `layout.tsx`.
   - Fix typo `upcommingEvents.tsx` -> `UpcomingEvents.astro`.
   - Remove exposed `public/karting-raw-2025-04-25-1305.excalidraw` from the web root.
   - Add `scroll-behavior: smooth` (with `prefers-reduced-motion: reduce` guard) and `section[id] { scroll-margin-top: 4.5rem }` so sticky header never covers anchor headings.

---

## 3. File Mapping & Target Tree

### 3.1 Action Matrix

| Current Path | Action | Target / Notes |
| --- | --- | --- |
| `next.config.ts`, `next-env.d.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `components.json`, `.prettierrc`, `.npmrc`, `tsconfig.tsbuildinfo`, `karting-assets/` | **Delete** | Unused Next.js / Tailwind / shadcn / lint tooling & empty dir |
| `src/components/ui/*`, `src/lib/utils.ts` | **Delete** | Replaced by `Carousel.astro` and semantic `.btn` CSS |
| `public/images/**/nextImageExportOptimizer/` (252 files) + `public/images/next-image-export-optimizer-hashes.json` | **Delete** | Replaced by `astro:assets` build-time WebP |
| `public/images/archive/` (7 files, ~10 MB incl. `video 1.mp4`), `public/images/social-icons/` (10 SVGs), `public/images/gallery/about_mod.jpeg` | **Delete** | Unused assets |
| `public/karting-raw-2025-04-25-1305.excalidraw` | **Delete** | Remove raw design file from `public/` (or move outside `public/` if archived) |
| `public/images/driver.jpeg` | **Move** | `src/assets/images/driver.jpeg` |
| `public/images/gallery/{go-kart.jpg,hero_mod1.jpg,kart-race.jpg,kart-race-2.jpg,kart-racer.jpeg,kart-start.jpg,kart-team-mono.jpg,karting-paddock.jpg,racer.jpeg,team.jpeg}` | **Move** | `src/assets/images/gallery/` (all 10 used gallery images) |
| `src/app/globals.css`, `layout.tsx`, `page.tsx` | **Migrate** | `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/pages/index.astro` |
| `src/components/sections/*.tsx` (`upcommingEvents.tsx` -> `UpcomingEvents.astro`) | **Migrate** | `src/components/sections/*.astro` (7 section components) |
| `package.json`, `tsconfig.json`, `.gitignore`, `Dockerfile`, `docker-compose.yaml`, `docker-compose.dev.yaml`, `README.md` | **Rewrite** | Astro single-dep config + `nginx:alpine` prod container |
| `.github/workflows/github-actions.yaml` | **Keep** | Existing `git pull origin main && docker compose up --detach --build --force-recreate` works unchanged |
| *(new)* | **Create** | `astro.config.mjs`, `src/data/site.ts`, `src/components/Carousel.astro`, `src/pages/404.astro`, `src/pages/sitemap.xml.ts`, `public/favicon.svg`, `public/robots.txt`, `public/fonts/inter-*.woff2` |

### 3.2 Target Directory Tree

```text
karting-nextjs/
├── .github/workflows/github-actions.yaml
├── .gitignore
├── Dockerfile
├── README.md
├── astro.config.mjs
├── docker-compose.dev.yaml
├── docker-compose.yaml
├── package.json
├── package-lock.json
├── tsconfig.json
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── fonts/
│       ├── inter-cyrillic-var.woff2
│       └── inter-latin-var.woff2
└── src/
    ├── assets/images/
    │   ├── driver.jpeg
    │   └── gallery/               # 10 active photos
    ├── components/
    │   ├── Carousel.astro         # Shared vanilla JS + CSS carousel
    │   └── sections/
    │       ├── About.astro
    │       ├── Contact.astro
    │       ├── Drivers.astro
    │       ├── Gallery.astro
    │       ├── Hero.astro
    │       ├── Sponsors.astro
    │       └── UpcomingEvents.astro
    ├── data/site.ts
    ├── layouts/BaseLayout.astro
    ├── pages/
    │   ├── 404.astro
    │   ├── index.astro
    │   └── sitemap.xml.ts
    └── styles/global.css
```

---

## 4. Phased Migration Procedure

### Phase 1 — Branch & Baseline
1. `git checkout -b migrate/astro` from clean `main`.
2. Optionally capture screenshots of `/` at `375px`, `768px`, and `1280px` before removing Next.js.

### Phase 2 — Clean Up Legacy Files & Move Active Assets

```bash
rm -rf node_modules .next out dist karting-assets src/components/ui src/lib
rm -f next.config.ts next-env.d.ts postcss.config.mjs eslint.config.mjs \
      components.json .prettierrc .npmrc tsconfig.tsbuildinfo \
      public/karting-raw-2025-04-25-1305.excalidraw \
      public/images/next-image-export-optimizer-hashes.json \
      public/images/gallery/about_mod.jpeg
find public/images -type d -name "nextImageExportOptimizer" -exec rm -rf {} +
rm -rf public/images/archive public/images/social-icons

mkdir -p src/assets/images public/fonts
mv public/images/driver.jpeg src/assets/images/driver.jpeg
mv public/images/gallery src/assets/images/gallery
rmdir public/images
```

### Phase 3 — Self-Host `Inter` Fonts

Download `Inter` variable `wght@400..700` `.woff2` (`cyrillic` + `latin` subsets) from Google Fonts CSS using a modern Chrome `User-Agent` into `public/fonts/inter-cyrillic-var.woff2` and `public/fonts/inter-latin-var.woff2`. Declare both `@font-face` blocks in `src/styles/global.css` with `font-weight: 400 700; font-display: optional;` and exact `unicode-range`s so Ukrainian glyphs render with zero external font requests and zero layout shift.

### Phase 4 — Minimal Single-Dependency Astro Setup

- **`package.json`**: Only `"astro"` under `dependencies`, no `devDependencies`, `engines.node` matching installed Astro's minimum (e.g., `>=22.12.0`), and scripts:
  - `"dev": "astro dev --host 0.0.0.0 --port 3000"`
  - `"build": "astro build"`
  - `"preview": "astro preview"`
- Run `npm install astro@latest` to generate `package-lock.json`.
- **`astro.config.mjs`**: `site: 'https://<production-domain>'`, `output: 'static'`, `outDir: './dist'`.
- **`tsconfig.json`**: Extend `astro/tsconfigs/strict`, include `[".astro/types.d.ts", "**/*"]`, exclude `["dist"]`, keep `"@/*": ["src/*"]`.
- **`.gitignore`**: Keep `/node_modules`, `/dist/`, `/.astro/`, `.DS_Store`, `*.pem`, `npm-debug.log*`, `.env*`.

### Phase 5 — Styles, Data & Base Layout

- **`src/styles/global.css`**:
  - `:root` tokens: `--bg: #fff`, `--fg: #0f172a`, `--primary: #1cadb0`, `--primary-fg: #f8fafc`, `--muted: #f1f5f9`, `--muted-fg: #64748b`, `--border: #e2e8f0`, `--radius: 0.625rem`.
  - `@font-face` (`Inter`), box-sizing reset, `body` (`Inter`, `antialiased`), `html { scroll-behavior: smooth }` (overridden to `auto` under `prefers-reduced-motion: reduce`), `section[id] { scroll-margin-top: 4.5rem }`.
  - Shared primitives: `.container` (`max-width: 72rem; margin-inline: auto;`), `.eyebrow` (`0.875rem`, uppercase, `letter-spacing: 0.2em`, `color: var(--primary)`), `.btn` (`border-radius: 9999px` pill + square/rounded variant via modifier), `.gallery-image` hover `scale(1.03)` (`300ms ease`).
- **`src/data/site.ts`**: Export `SITE` (brand `KARTINGX`, Ukrainian SEO title/description/keywords, nav links `#team`, `#drivers`, `#sponsors`, contact `hello@kartingx.example` / `+380000000000`), `DRIVERS` (3 entries importing `driver.jpeg`), and `GALLERY` (10 entries importing `src/assets/images/gallery/*`).
- **`src/layouts/BaseLayout.astro`**:
  - Props: `title?: string`, `description?: string`, `noindex?: boolean`.
  - `<html lang="uk">`, `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`, canonical, OpenGraph/Twitter meta with `getImage({ src: heroImg, format: 'jpeg', width: 1200, height: 630, fit: 'cover', quality: 80 })`.
  - Sticky `<header>` (`position: sticky; top: 0; backdrop-filter: blur(8px)`) with `KARTINGX` brand link, desktop nav links, and `"Стати партнером"` CTA, wrapping `<main><slot /></main>`.

### Phase 6 — Shared Carousel, 7 Sections & SEO Endpoints

- **`src/components/Carousel.astro`**:
  - Props: `label: string`, `loop?: boolean` (`false` default), `autoplayMs?: number` (`0` default), `class?: string`.
  - Reads CSS `--per-view` (`getComputedStyle`) so JS never duplicates breakpoints (`1` for Drivers; `1` / `2` at `>=768px` / `3` at `>=1024px` for Gallery).
  - Handles prev/next buttons (disabled at bounds when `!loop`), seamless clone wrap when `loop`, `ResizeObserver`, keyboard `ArrowLeft`/`ArrowRight`, pointer swipe (`touch-action: pan-y`), and pauses autoplay on hover/focus/`document.hidden` (disabled under `prefers-reduced-motion: reduce`).
- **7 Section Components (`src/components/sections/*.astro`)**:
  - `Hero.astro`: Dark `--fg` surface, `kart-racer.jpeg` (`loading="eager"`, `fetchpriority="high"`, `format="webp"`), headline `"Партнерство, яке рухається вперед"`, CTA to `#sponsors`.
  - `About.astro` (`#team`): 2-column grid at `>=1024px` with `kart-team-mono.jpg` (`aspect-video`, `loading="lazy"`).
  - `Drivers.astro` (`#drivers`): `Carousel` (`loop={false}`), `driver.jpeg` cards with `grayscale` -> `grayscale(0)` hover (`500ms`).
  - `UpcomingEvents.astro` (`#events`): `aspect-square` container with lazy `<iframe src="https://fau.ua/events/" title="Календар подій FAU" loading="lazy" />`.
  - `Gallery.astro` (`#gallery`): `Carousel` (`loop={true}`, `autoplayMs={4000}`), 10 `aspect-square` WebP images inside `.gallery-image`.
  - `Sponsors.astro` (`#sponsors`): Dark `--fg` CTA banner linking to `#contact`.
  - `Contact.astro` (`#contact`): Email, phone link, `"Концепт-проєкт"`.
- **Pages & SEO**:
  - `src/pages/index.astro`: Composes `BaseLayout` + all 7 sections.
  - `src/pages/404.astro`: Ukrainian 404 (`noindex={true}`) with link back to `/`.
  - `src/pages/sitemap.xml.ts`: ~15-line zero-dep XML generator emitting `/`.
  - `public/robots.txt` + minimal `public/favicon.svg` (`KARTINGX` monogram).

### Phase 7 — Minimal Docker & VPS Deployment

- **`Dockerfile`** (3 stages, zero Node.js in prod):
  - `dev`: `node:24.13.1-bookworm-slim`, `npm install`, `CMD ["npm", "run", "dev"]`.
  - `build`: `node:24.13.1-bookworm-slim`, `npm ci && npm run build`.
  - `prod`: `nginx:alpine`, `COPY --from=build /app/dist /usr/share/nginx/html` (plus inline `error_page 404 /404.html` server config if custom 404 is needed).
- **`docker-compose.yaml`**: Keep `container_name: karting-nextjs`, `restart: unless-stopped`, map `3004:80`.
- **`docker-compose.dev.yaml`**: Keep `container_name: karting-nextjs`, `ports: 3000:3000`, `develop.watch` syncing `.` to `/app`.
- **`.github/workflows/github-actions.yaml`**: Keep untouched.

---

## 5. Verification Checklist

- [ ] `package.json` contains **only `"astro"`** (`0` `devDependencies`); `.npmrc`, Next.js, Tailwind, Embla, and `nextImageExportOptimizer` directories are completely removed.
- [ ] `npm ci && npm run build` succeeds cleanly; `dist/` contains `index.html`, `404.html`, `sitemap.xml`, `robots.txt`, `favicon.svg`, `fonts/inter-*.woff2`, and `_astro/*.webp`.
- [ ] Preview (`npm run preview`) across `375px`, `768px`, and `1280px`:
  - Zero console errors, zero `404` requests, zero requests to `fonts.googleapis.com` / `fonts.gstatic.com`.
  - `Inter` renders Ukrainian glyphs cleanly; sticky header links scroll smoothly without clipping section headings.
  - Both carousels (Drivers bounded `1`-per-view; Gallery looping `1`/`2`/`3`-per-view with `4s` autoplay) work via buttons, keyboard, and swipe.
  - `UpcomingEvents` FAU iframe renders cleanly.
- [ ] `docker compose build && docker compose up -d` serves the site on `http://localhost:3004` from `nginx:alpine` with `404` routed to `404.html`.

---

## 6. Risks & Mitigations

| Risk | Mitigation |
| --- | --- |
| Unknown production domain for `site` / `robots.txt` | Parameterize in `astro.config.mjs` (`site`) + 1 line in `public/robots.txt`; confirm domain before merging. |
| `nginx:alpine` default 404 page | Copy a 6-line `nginx.conf` (`error_page 404 /404.html;`) in `Dockerfile` `prod` stage. |
| Missing Ukrainian glyphs in `Inter` | Download both `cyrillic` and `latin` variable `.woff2` subsets and verify `ї`, `і`, `є`, `ґ`, `ʼ`. |
| Visual drift after removing Tailwind | Compare `375px`, `768px`, `1280px` against Phase 1 screenshots using identical hex/oklch tokens and spacing. |
