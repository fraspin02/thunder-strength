// Dati mock. Struttura pensata per essere sostituita da un backend e-commerce
// (Shopify Storefront API o Medusa): basta rimpiazzare le funzioni in fondo al file.

export type ProductSpecs = {
  peso: string;
  ingombro: string;
  caricoMax: string;
  materiale: string;
};

export type ProductBadge = "Nuovo" | "Pro" | "Best seller" | "B2B";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  /** Prezzo in EUR (IVA inclusa). null se solo su richiesta */
  price: number | null;
  priceOnRequest: boolean;
  images: string[];
  specs: ProductSpecs;
  badges: ProductBadge[];
};

export type ProductLine = {
  id: string;
  name: string;
  slug: string;
  image: string | null; // null = foto mancante (segnaposto)
  /** prodotto rappresentativo (scheda); null = linea in arrivo */
  product: string | null;
  alt: string;
};

export const productLines: ProductLine[] = [
  { id: "rack", name: "Rack & Power", slug: "rack-power", product: "power-rack-x1", image: "/images/products/power-rack-x1-front.webp", alt: "Power rack THUNDER nero opaco su fondo grafite" },
  { id: "panche", name: "Panche", slug: "panche", product: "panca-fid-regolabile", image: "/images/products/bench-adjustable.webp", alt: "Panca regolabile THUNDER nera" },
  { id: "isotoniche", name: "Isotoniche", slug: "isotoniche", product: "chest-press-iso-lateral", image: "/images/products/chest-press-plate.webp", alt: "Chest press a dischi THUNDER" },
  { id: "cavi", name: "Cavi & Funzionale", slug: "cavi-funzionale", product: "cable-crossover-dual", image: "/images/products/cable-crossover.webp", alt: "Cable crossover THUNDER a doppio pacco pesi" },
  // TODO: sostituire con foto ufficiale (categoria Cardio)
  { id: "cardio", name: "Cardio", slug: "cardio", product: null, image: null, alt: "Linea cardio THUNDER" },
];

export const products: Product[] = [
  {
    id: "p-x1",
    slug: "power-rack-x1",
    name: "Thunder Power Rack X1",
    category: "Rack & Power",
    price: 3490,
    priceOnRequest: false,
    images: ["/images/products/power-rack-x1-front.webp", "/images/products/power-rack-x1-side.webp"],
    specs: { peso: "186 kg", ingombro: "142 × 168 × 230 cm", caricoMax: "500 kg", materiale: "Acciaio 80×80 mm · 3 mm" },
    badges: ["Pro", "Best seller"],
  },
  {
    id: "p-fid",
    slug: "panca-fid-regolabile",
    name: "Panca FID Regolabile",
    category: "Panche",
    price: 890,
    priceOnRequest: false,
    images: ["/images/products/bench-adjustable.webp"],
    specs: { peso: "58 kg", ingombro: "62 × 145 × 48 cm", caricoMax: "400 kg", materiale: "Acciaio 60×60 mm · similpelle" },
    badges: ["Nuovo"],
  },
  {
    id: "p-cc",
    slug: "cable-crossover-dual",
    name: "Cable Crossover Dual Stack",
    category: "Cavi & Funzionale",
    price: null,
    priceOnRequest: true,
    images: ["/images/products/cable-crossover.webp"],
    specs: { peso: "520 kg", ingombro: "410 × 110 × 235 cm", caricoMax: "2 × 100 kg", materiale: "Acciaio 80×80 mm · 3 mm" },
    badges: ["Pro", "B2B"],
  },
  {
    id: "p-cp",
    slug: "chest-press-iso-lateral",
    name: "Chest Press Iso-Lateral",
    category: "Isotoniche a dischi",
    price: 2790,
    priceOnRequest: false,
    images: ["/images/products/chest-press-plate.webp"],
    specs: { peso: "164 kg", ingombro: "175 × 150 × 160 cm", caricoMax: "300 kg", materiale: "Acciaio 80×80 mm · 3 mm" },
    badges: ["Pro"],
  },
  {
    id: "p-dr",
    slug: "dumbbell-rack-2-tier",
    name: "Rastrelliera Manubri 2 Livelli",
    category: "Accessori",
    price: 1190,
    priceOnRequest: false,
    images: ["/images/products/dumbbell-rack.webp"],
    specs: { peso: "72 kg", ingombro: "240 × 60 × 82 cm", caricoMax: "600 kg", materiale: "Acciaio 60×60 mm" },
    badges: ["Nuovo"],
  },
  {
    id: "p-x1-pro",
    slug: "power-rack-x1-pro-b2b",
    name: "Power Rack X1 — Linea Club",
    category: "Rack & Power",
    price: null,
    priceOnRequest: true,
    images: ["/images/products/power-rack-x1-side.webp"],
    specs: { peso: "214 kg", ingombro: "142 × 198 × 240 cm", caricoMax: "600 kg", materiale: "Acciaio 80×80 mm · 3 mm" },
    badges: ["B2B"],
  },
];

export const bestSellers = () => products;
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

// Formato "€ 3.490" (raggruppamento delle migliaia anche a 4 cifre)
export const formatPrice = (value: number) =>
  `€ ${new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" } as Intl.NumberFormatOptions).format(value)}`;
