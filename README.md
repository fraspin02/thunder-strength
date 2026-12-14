# THUNDER STRENGTH — Home e-commerce

Next.js 15 (App Router) · TypeScript · Tailwind 3 · GSAP (ScrollTrigger, SplitText) · Lenis.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # export statico in out/ (GitHub Pages)
npm run package  # build + backend PHP in release/public_html (hosting Apache)
```

Produzione su hosting Apache + PHP con pannello `/admin/`: vedi [docs/INSTALLAZIONE.md](docs/INSTALLAZIONE.md).
Guida per il cliente: [docs/GUIDA-PANNELLO.md](docs/GUIDA-PANNELLO.md).

## Struttura

- `app/(site)/` — sito pubblico (layout con provider, cursore, grana): home, `prodotti/`, `categoria/[slug]`, `linee/[slug]`, scheda `prodotti/[slug]`
- `app/admin/` + `components/admin/` — pannello di gestione (API PHP; demo in memoria su GitHub Pages)
- `php/` — backend PHP (API, SQLite, pagine SEO, `.htaccess`)
- `lib/catalog.ts` + `components/providers/CatalogProvider.tsx` — catalogo: seed della build, poi `/content/catalog.json` pubblicato dal pannello
- `components/home/<sezione>/` — una cartella per sezione (header, hero, manifesto, lines, flagship, bestsellers, trust, b2b, materials, testimonials, gallery, cta, footer)
- `components/shop/` — mini-carrello (drawer) con richiesta preventivo su WhatsApp, ricerca overlay
- `lib/whatsapp.ts` — numero WhatsApp e messaggi precompilati
- `components/providers/` — `SmoothScrollProvider` (Lenis + ScrollTrigger), `ShopProvider` (carrello mock), `TransitionProvider` (sipario blu obliquo)
- `components/brand/` — fulmine e logo SVG (**TODO: sostituire con SVG ufficiale**)
- `hooks/` — `useReveal`, `useMagnetic`, `useCountUp`, `useReducedMotion`
- `lib/gsap.ts` — registrazione plugin, condizioni `matchMedia`, poligoni diagonali a 12°
- `data/seed.json` — catalogo iniziale; `data/*.ts` — tipi e testi fissi
- `tailwind.config.ts` — design token (colori, font, scale tipografiche, spacing, easing)

## Immagini

I file in `public/images/**` sono **segnaposto scuri** generati da `npm run placeholders`
con gli stessi nomi delle foto Codex (`.webp` usato dal codice, `.png` anche presente).
Basta sovrascriverli con le foto vere (stesso nome). Lo script non sovrascrive file esistenti
(`--force` per rigenerare).

Contenuti mancanti marcati `TODO` nel codice: video hero, foto categoria Cardio, macro
verniciatura/cuscinetti/imbottiture, foto galleria, loghi partner, foto testimonianze,
indirizzo/P.IVA reali, newsletter.
