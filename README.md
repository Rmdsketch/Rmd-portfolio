# RmdSketch — macOS Portfolio

Personal portfolio of **Muhamad Ramadani** (RmdSketch) — AI/ML, Computer Vision, and MLOps enthusiast based in Yogyakarta, Indonesia.

Instead of a normal scrolling page, the site is a small macOS desktop: a menu bar, a dock, draggable windows, and working apps. Every icon opens something real — there are no dead controls.

## Highlights

- **macOS desktop shell** — wallpaper, menu bar, dock with magnification, desktop icons, and windows with minimize / maximize / close.
- **Real apps, not mockups** — Finder-style project browser, Terminal with a mini filesystem and zsh-like commands, Notes with local persistence, Mail compose, System Settings, and a CV viewer with print-to-PDF.
- **Working widgets** — GitHub contribution graph (live API), weather, analog/digital clock, and a quick memo; all draggable and persisted per visitor.
- **Spotlight-style search** — `Ctrl` / `⌘ + K` opens a command palette that jumps to any app, page, or project.
- **Bilingual (EN / ID)** — a single toggle switches every page, widget, and metadata string; the choice is remembered.
- **Light & dark mode** — translucent widget surfaces in light mode, full dark theme, both driven by design tokens.
- **Mobile-first shell** — on phones the same content runs as an iOS-style layout: status bar, stacked widgets, and a bottom dock (tested at 390 × 844).
- **SEO-friendly** — file-based routing, metadata, and Open Graph via Next.js (the old CRA build was client-only).

## Featured Projects

| Project | Year | Description | Stack | Links |
| --- | --- | --- | --- | --- |
| **PlantoGuard** | 2025 | Flutter app that detects tomato plant disease from a leaf photo, backed by a Flask API running a TFLite model. | Flutter, TensorFlow, Python, Flask | [Code](https://github.com/Rmdsketch/PlantoGuard) |
| **Indonesian Herb Leaf CNN** | 2025 | CNN that identifies 9 Indonesian herb species from leaf images — 88% validation accuracy. | Python, TensorFlow, OpenCV, scikit-learn | [Code](https://github.com/Rmdsketch/Klasifikasi-Gambar-Daun-Untuk-Identifikasi-Jenis-Tanaman-menggunakan-Metode-CNN) |
| **Dutaku Sleman** | 2024 | Selection platform for the Sleman Regency tourism ambassador program, ranked with the SAW method. | React, Vite, Flask, MySQL | [Live](https://dutaku-sleman.vercel.app/) · [Code](https://github.com/Rmdsketch/Dutaku-Sleman) |
| **Bookshelf App** | 2024 | Book tracker built with DOM and Web Storage for Dicoding's beginner front-end course. | HTML5, CSS, JavaScript | [Live](https://rmdsketch.github.io/Bookshelf-App/) · [Code](https://github.com/Rmdsketch/Bookshelf-App) |

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router) + [React 19](https://react.dev/)
- **Animation:** [Motion](https://motion.dev/)
- **Icons:** [react-icons](https://react-icons.github.io/react-icons/) (Simple Icons brand logos)
- **Validation:** [Zod](https://zod.dev/)
- **Linting:** ESLint with `eslint-config-next`
- **Deployment:** [Vercel](https://vercel.com/) — every push to `main` auto-deploys to production

Content lives in plain JavaScript modules (`src/content/`), so updating a project, skill, or translation never touches a component.

## Project Structure

```
app/                        # Next.js App Router routes
├── layout.jsx              # Root layout: shell, providers, metadata
├── page.jsx                # Desktop home
├── about/ contact/ resume/ # Portfolio pages (each opens as a window)
└── projects/
    ├── page.jsx            # Finder-style project browser
    └── [slug]/page.jsx     # Project case study

src/
├── components/
│   ├── shell/              # Menu bar, dock, windows, launcher, terminal, wallpapers
│   ├── pages/              # Content rendered inside each window
│   ├── widgets/            # Clock, GitHub, weather, memo widgets
│   └── ui/                 # Shared UI (menus, window chrome)
├── content/                # Single source of truth: site, projects, skills, music, i18n
├── lib/                    # Helpers: i18n, storage, drag, formatting
└── assets/                 # Images, logos, WebP screenshots

public/                     # CV.pdf, favicons, wallpapers, static files
```

## Local Development

```bash
git clone https://github.com/Rmdsketch/Rmd-portfolio.git
cd Rmd-portfolio
npm install
npm run dev                 # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

Optional: set `NEXT_PUBLIC_SITE_URL` (e.g. on Vercel) so Open Graph URLs resolve to the real production domain.

## Credits

- [R0shish/macos-styled-portfolio](https://github.com/R0shish/macos-styled-portfolio) — reference for the macOS desktop shell concept, window behavior, and app layout.
- Brand logos come from [Simple Icons](https://simpleicons.org/) via react-icons; app icons are drawn with CSS/SVG.
