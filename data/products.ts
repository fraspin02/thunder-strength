// Dati mock. Struttura pensata per essere sostituita da un backend e-commerce
// (Shopify Storefront API o Medusa): basta rimpiazzare le funzioni in fondo al file.

export type ProductSpecs = {
  peso: string;
  ingombro: string;
  caricoMax: string;
  materiale: string;
};

export type ProductBadge = "Nuovo" | "Pro" | "Best seller" | "B2B" | "Limited Edition" | "Usato";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  /** id della linea (ProductLine.id) per l'archivio filtrato */
  line?: string;
  /** id della sottocategoria del menù (data/catalog.ts) */
  sub: string;
  description: string;
  /** Prezzo in EUR (IVA inclusa). null se solo su richiesta */
  price: number | null;
  priceOnRequest: boolean;
  /** vuoto = foto in arrivo (segnaposto) */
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
    sub: "panche-rack",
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
    sub: "panche-rack",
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
    sub: "carico-selezionabile",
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
    sub: "carico-libero",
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
    sub: "panche-rack",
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
    sub: "panche-rack",
    name: "Power Rack X1 — Linea Club",
    category: "Rack & Power",
    price: null,
    priceOnRequest: true,
    images: ["/images/products/power-rack-x1-side.webp"],
    specs: { peso: "214 kg", ingombro: "142 × 198 × 240 cm", caricoMax: "600 kg", materiale: "Acciaio 80×80 mm · 3 mm" },
    badges: ["B2B"],
  },
  // LIMITED EDITION LINE: disponibilità e colori in data/limited.ts
  // TODO: foto definitive (prompt Codex: images/limited/*.webp)
  {
    id: "p-le-pullover",
    line: "isotoniche",
    sub: "carico-libero",
    slug: "pullover-machine-limited",
    name: "Pullover Machine",
    category: "Limited Edition",
    description: "Rivisitazione della leggendaria pullover a camma della golden era: il movimento che isolava il gran dorsale come nessun manubrio sapeva fare. Prodotta a mano in serie numerata.",
    price: null,
    priceOnRequest: true,
    images: ["/images/limited/pullover.webp"],
    specs: { peso: "210 kg", ingombro: "160 × 140 × 175 cm", caricoMax: "200 kg", materiale: "Acciaio 80×80 mm · 3 mm" },
    badges: ["Limited Edition"],
  },
  {
    id: "p-le-hack",
    line: "isotoniche",
    sub: "carico-libero",
    slug: "hack-squat-limited",
    name: "Hack Squat",
    category: "Limited Edition",
    description: "L'hack squat a slitta dei primi anni 2000, ricostruito con guide lineari moderne e la stessa inclinazione dell'originale. Serie numerata.",
    price: null,
    priceOnRequest: true,
    images: ["/images/limited/hack-squat.webp"],
    specs: { peso: "290 kg", ingombro: "220 × 130 × 160 cm", caricoMax: "400 kg", materiale: "Acciaio 80×80 mm · 3 mm" },
    badges: ["Limited Edition"],
  },
  {
    id: "p-le-tbar",
    line: "isotoniche",
    sub: "carico-libero",
    slug: "t-bar-row-limited",
    name: "T-Bar Row",
    category: "Limited Edition",
    description: "Il rematore T-bar con appoggio petto che ha costruito le schiene degli anni '90, riproposto con rifiniture artigianali. Serie numerata.",
    price: null,
    priceOnRequest: true,
    images: ["/images/limited/t-bar-row.webp"],
    specs: { peso: "130 kg", ingombro: "190 × 90 × 110 cm", caricoMax: "250 kg", materiale: "Acciaio 60×60 mm · 3 mm" },
    badges: ["Limited Edition"],
  },

  // ESEMPIO: prodotti dimostrativi per popolare le categorie del menù (foto generate con Codex)
  {
    id: "p-ex-legpress-used",
    sub: "macchine-usato",
    slug: "leg-press-45-usata",
    name: "Leg Press 45° — Usato",
    category: "Usato ricondizionato",
    description: "Leg press 45° usata, revisionata dai nostri tecnici: cuscinetti e imbottiture nuovi, telaio riverniciato.",
    price: null,
    priceOnRequest: true,
    images: ["/images/products/leg-press-45-usata.webp"],
    specs: { peso: "320 kg", ingombro: "230 × 160 × 150 cm", caricoMax: "500 kg", materiale: "Acciaio verniciato" },
    badges: ["Usato"],
  },
  {
    id: "p-ex-barbell",
    sub: "bilancieri",
    slug: "bilanciere-olimpico-20kg",
    name: "Bilanciere Olimpico 20 kg",
    category: "Bilancieri",
    description: "Bilanciere olimpico da 220 cm con boccole su cuscinetti, zigrinatura media e carico massimo di 700 kg.",
    price: 320,
    priceOnRequest: false,
    images: ["/images/products/bilanciere-olimpico-20kg.webp"],
    specs: { peso: "20 kg", ingombro: "220 cm · Ø 28 mm", caricoMax: "700 kg", materiale: "Acciaio cromato" },
    badges: [],
  },
  {
    id: "p-ex-dumbbells",
    sub: "manubri",
    slug: "serie-manubri-esagonali",
    name: "Serie Manubri Esagonali 2,5–30 kg",
    category: "Manubri",
    description: "Serie completa di manubri esagonali gommati con impugnatura cromata zigrinata, a passi di 2,5 kg.",
    price: null,
    priceOnRequest: true,
    images: ["/images/products/serie-manubri-esagonali.webp"],
    specs: { peso: "390 kg (serie)", ingombro: "12 coppie", caricoMax: "—", materiale: "Ghisa gommata · acciaio" },
    badges: [],
  },
  {
    id: "p-ex-plates",
    sub: "dischi",
    slug: "dischi-olimpici-ghisa",
    name: "Dischi Olimpici in Ghisa",
    category: "Pesi a disco",
    description: "Dischi olimpici in ghisa verniciata con foro da 50 mm, da 1,25 a 25 kg.",
    price: null,
    priceOnRequest: true,
    images: ["/images/products/dischi-olimpici-ghisa.webp"],
    specs: { peso: "1,25–25 kg", ingombro: "Foro 50 mm", caricoMax: "—", materiale: "Ghisa verniciata" },
    badges: [],
  },
  {
    id: "p-ex-treadmill",
    sub: "cardio-nuovo",
    slug: "tapis-roulant-pro",
    name: "Tapis Roulant Pro",
    category: "Cardio",
    description: "Tapis roulant professionale con motore AC da 4 CV, velocità fino a 22 km/h e inclinazione fino al 15%.",
    price: null,
    priceOnRequest: true,
    images: ["/images/products/tapis-roulant-pro.webp"],
    specs: { peso: "180 kg", ingombro: "210 × 90 × 160 cm", caricoMax: "180 kg (utente)", materiale: "Acciaio · alluminio" },
    badges: ["Nuovo"],
  },
  {
    id: "p-ex-bike-used",
    sub: "cardio-usato",
    slug: "bike-verticale-usata",
    name: "Bike Verticale — Usato",
    category: "Cardio usato",
    description: "Bike verticale professionale usata, revisionata e con elettronica testata.",
    price: null,
    priceOnRequest: true,
    images: ["/images/products/bike-verticale-usata.webp"],
    specs: { peso: "75 kg", ingombro: "110 × 60 × 145 cm", caricoMax: "150 kg (utente)", materiale: "Acciaio verniciato" },
    badges: ["Usato"],
  },
];

export const bestSellers = () => products.filter((p) => p.images.length && p.category !== "Limited Edition");
/** Prodotti di una macro-categoria o sottocategoria del menù (data/catalog.ts) */
export const productsBySubs = (subIds: string[]) => products.filter((p) => subIds.includes(p.sub));
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getLine = (slug: string) => productLines.find((l) => l.slug === slug);
export const lineOf = (p: Product) => productLines.find((l) => l.id === p.line);
export const productsByLine = (lineId: string) => products.filter((p) => p.line === lineId);

// Formato "€ 3.490" (raggruppamento delle migliaia anche a 4 cifre)
export const formatPrice = (value: number) =>
  `€ ${new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" } as Intl.NumberFormatOptions).format(value)}`;
