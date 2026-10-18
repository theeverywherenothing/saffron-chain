# SaffronChain

Interactive, frontend-only demo of a traceability, inventory and marketplace network for Kashmiri saffron.

**Live:** https://saffron-chain.pages.dev

- Scroll-driven landing story: problem → solution → supply-chain journey → live batch simulation → how the hash-chained ledger works (with a tamper demo) → architecture → package lineage & QR verification → database & price transparency → marketplace.
- Persona workspace (no login): admin, farmer, collector, processor, wholesaler, retailer and buyer dashboards.
- Public marketplace with simulated checkout and QR verification pages.

All data is fictional demo data stored in your browser; the ledger is simulated (real SHA-256 hashing, no network). Use **Reset demo** to restore the seed.

## Run

```bash
npm install
npm run dev      # local dev server
npm run build    # static build in dist/
npm run deploy   # build + upload to Cloudflare Pages
```

Docs: `GLOSSARY.md`, `docs/adr/`, `PRESENTATION_SCRIPT.md`. Stack: Vite, React, TypeScript, Tailwind v4, GSAP, anime.js, Zustand.
