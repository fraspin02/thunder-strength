# THUNDER STRENGTH — Home e-commerce

Next.js 15 (App Router) · TypeScript · Tailwind 3 · GSAP (ScrollTrigger, SplitText) · Lenis.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # export statico in out/ (GitHub Pages)
```

## Struttura

- `app/` — layout (font Barlow/Inter, provider, cursore, grana), home `page.tsx`, stub scheda `prodotti/[slug]`
- `components/home/<sezione>/` — una cartella per sezione (preloader, header, hero, manifesto, lines, flagship, bestsellers, trust, b2b, materials, testimonials, gallery, cta, footer)
- `components/shop/` — mini-carrello (drawer) con richiesta preventivo su WhatsApp, ricerca overlay
- `lib/whatsapp.ts` — numero WhatsApp (**TODO: numero reale**) e messaggi precompilati
- `components/providers/` — `SmoothScrollProvider` (Lenis + ScrollTrigger), `ShopProvider` (carrello mock), `TransitionProvider` (sipario blu obliquo)
- `components/brand/` — fulmine e logo SVG (**TODO: sostituire con SVG ufficiale**)
- `hooks/` — `useReveal`, `useMagnetic`, `useCountUp`, `useReducedMotion`
- `lib/gsap.ts` — registrazione plugin, condizioni `matchMedia`, poligoni diagonali a 12°
- `data/products.ts` — dati mock, pronti da sostituire con Shopify Storefront / Medusa
- `tailwind.config.ts` — design token (colori, font, scale tipografiche, spacing, easing)

## Immagini

I file in `public/images/**` sono **segnaposto scuri** generati da `npm run placeholders`
con gli stessi nomi delle foto Codex (`.webp` usato dal codice, `.png` anche presente).
Basta sovrascriverli con le foto vere (stesso nome). Lo script non sovrascrive file esistenti
(`--force` per rigenerare).

Contenuti mancanti marcati `TODO` nel codice: video hero, foto categoria Cardio, macro
verniciatura/cuscinetti/imbottiture, foto galleria, loghi partner, foto testimonianze,
indirizzo/P.IVA/telefono reali, numero WhatsApp (`lib/whatsapp.ts`), newsletter.
