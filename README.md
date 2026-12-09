<div align="center">

# Pacôme Pertant ✲ Portfolio

**Motion & Sound Designer — Paris**

*Shapes, rhythm, and visual narrative across 2D and 3D canvases.*

<br />

<img src="./public/assets/aistudio/image_bddf76e4.png" alt="Pacôme Pertant 3D Spiral Portfolio Preview" width="100%" />

</div>

---

## About

An interactive portfolio showcasing the motion design, 3D studies, and sound design work of **Pacôme Pertant**. Built around a tactile, dark-canvas aesthetic (`#0A0A0A`) with kinetic typography, custom WebGL shaders, spatial audio feedback, and smooth scroll choreography.

### Highlights

- **3D Spiral & List Views** — Switch seamlessly between a curved Three.js project spiral with custom GLSL shaders and a typographic index list with trailing hover previews.
- **Spatial Audio Experience** — Interactive ambient soundtrack and UI sound effects powered by Howler.js, with mute persistence and automatic ducking during video playback.
- **Adaptive HLS Video & Showreel** — Fullscreen Mux HLS video player with custom timeline thumbnail scrubbing and keyboard support.
- **Choreographed Motion** — GSAP ScrollTrigger, SplitText, Lenis smooth scrolling, and Lottie micro-animations across the loader, menu, project case studies, and about page.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Vue 3 (`<script setup>`), TypeScript, Vite |
| State & Routing | Pinia, Vue Router (HTML5 History) |
| 3D & Shaders | Three.js, custom GLSL vertex/fragment shaders, EffectComposer |
| Motion & Scroll | GSAP (`ScrollTrigger`, `SplitText`), Lenis, Lottie Web |
| Media & Audio | HLS.js (Mux streaming), Howler.js |

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Type-check with vue-tsc
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Production Deployment (Vercel)

This repository is pre-configured for **Vercel** via `vercel.json`:

- **SPA Routing**: Rewrites client routes (`/about`, `/projects/:slug`) to `/index.html` while preserving static asset paths.
- **Asset Caching**: Immutable long-term cache headers for `/assets/*`, `/fonts/*`, `/sounds/*`, `/sanity/*`, `/img/*`, and `/mux-posters/*`.
- **Security Headers**: `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy` enabled by default.

### Deploy Steps

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Connect your custom domain under **Project Settings → Domains** and update the `og:image` / `og:url` metadata in `index.html` if you want absolute canonical URLs for your domain.
