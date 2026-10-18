# SaffronChain demo

Frontend-only Vite + React + TS SPA (hash routing). See `prompt.md` (brief), `GLOSSARY.md` (vocabulary — use it), `docs/adr/`.

- `src/domain/` — types, business rules (`ops.ts`), selectors, simulated hash-chain ledger, seed. All mutations go through `ops.ts` via `useDemo().run(d => op.x(d, …))`.
- `src/store/store.ts` — single Zustand store persisted to localStorage (`saffronchain-demo-v1`); `resetDemo()` restores the seed.
- `src/landing/` — scroll story (GSAP ScrollTrigger; plugins registered in `src/gsap.ts`).
- `src/public/` — marketplace, listing detail, checkout, QR verification.
- `src/workspace/` — persona-based dashboards.
- Design tokens in `src/index.css` (burgundy, saffron, stigma, ivory, graphite, crocus). Fonts: Bodoni Moda (display), Hanken Grotesk (body), JetBrains Mono (hashes/IDs only).

Rules: label demo data and simulated ledger entries; never present declared grades as verified; respect prefers-reduced-motion.

Commands: `npm run dev`, `npm run build`.
