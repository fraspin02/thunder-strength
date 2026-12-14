// Tipi dei prodotti. I dati stanno nel catalogo (lib/catalog.ts), gestito dal pannello /admin.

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
  line: string | null;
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
  /** Solo nel pannello: i prodotti nascosti non vengono pubblicati */
  hidden?: boolean;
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

// Formato "€ 3.490" (raggruppamento delle migliaia anche a 4 cifre)
export const formatPrice = (value: number) =>
  `€ ${new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" } as Intl.NumberFormatOptions).format(value)}`;
