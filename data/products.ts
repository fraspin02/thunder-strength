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
  /** id della linea (ProductLine.id) per l'archivio filtrato */
  line: string;
  description: string;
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
  intro: string;
};

export const productLines: ProductLine[] = [
  { id: "rack", intro: "Power rack, half rack e stazioni per il carico libero: telai 80×80 mm in acciaio da 3 mm, pensati per reggere anni di stacchi e squat.", name: "Rack & Power", slug: "rack-power", product: "power-rack-x1", image: "/images/products/power-rack-x1-front.webp", alt: "Power rack THUNDER nero opaco su fondo grafite" },
  { id: "panche", intro: "Panche piane, regolabili e FID con imbottiture ad alta densità e regolazioni a scala, stabili sotto carichi pesanti.", name: "Panche", slug: "panche", product: "panca-fid-regolabile", image: "/images/products/bench-adjustable.webp", alt: "Panca regolabile THUNDER nera" },
  { id: "isotoniche", intro: "Macchine a dischi iso-laterali con traiettorie convergenti, per allenare ogni lato in modo indipendente.", name: "Isotoniche", slug: "isotoniche", product: "chest-press-iso-lateral", image: "/images/products/chest-press-plate.webp", alt: "Chest press a dischi THUNDER" },
  { id: "cavi", intro: "Cable crossover e stazioni funzionali a doppio pacco pesi, con pulegge regolabili su tutta l'altezza.", name: "Cavi & Funzionale", slug: "cavi-funzionale", product: "cable-crossover-dual", image: "/images/products/cable-crossover.webp", alt: "Cable crossover THUNDER a doppio pacco pesi" },
  // TODO: sostituire con foto ufficiale (categoria Cardio)
  { id: "cardio", intro: "La linea cardio THUNDER è in sviluppo. Scrivici per essere avvisato al lancio.", name: "Cardio", slug: "cardio", product: null, image: null, alt: "Linea cardio THUNDER" },
];

export const products: Product[] = [
  {
    id: "p-x1",
    line: "rack",
    description: "Il rack di punta THUNDER: montanti 80×80 mm, fori numerati ogni 5 cm, J-hook e braccia di sicurezza inclusi. Progettato per l'uso intensivo in palestra e per le home gym più esigenti.",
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
    line: "panche",
    description: "Panca FID con schienale regolabile da -10° a 85° e seduta a tre posizioni. Ruote e maniglia per spostarla senza fatica.",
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
    line: "cavi",
    description: "Doppio pacco pesi da 100 kg, pulegge regolabili su 20 posizioni e sbarra per trazioni integrata. La stazione cavi per le sale pesi professionali.",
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
    line: "isotoniche",
    description: "Chest press a dischi con bracci indipendenti e traiettoria convergente. Seduta e schienale regolabili per adattarsi a ogni corporatura.",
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
    line: "rack",
    description: "Rastrelliera a due livelli con selle inclinate, per tenere in ordine una serie completa di manubri esagonali.",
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
    line: "rack",
    description: "Versione club del Power Rack X1, più alta e profonda, con piastre di ancoraggio a pavimento e accessori modulari. Configurabile su richiesta.",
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
export const getLine = (slug: string) => productLines.find((l) => l.slug === slug);
export const lineOf = (p: Product) => productLines.find((l) => l.id === p.line);
export const productsByLine = (lineId: string) => products.filter((p) => p.line === lineId);

// Formato "€ 3.490" (raggruppamento delle migliaia anche a 4 cifre)
export const formatPrice = (value: number) =>
  `€ ${new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" } as Intl.NumberFormatOptions).format(value)}`;
