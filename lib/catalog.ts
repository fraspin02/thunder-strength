// Catalogo: prodotti, categorie, linee, Limited Edition, palestre e realizzazioni.
// In produzione i dati arrivano da /content/catalog.json, pubblicato dal pannello /admin (PHP).
// data/seed.json è la copia inclusa nella build: serve per generare le pagine statiche e
// come catalogo iniziale quando il pannello parte la prima volta.
import seed from "@/data/seed.json";
import type { Category, SubCategory } from "@/data/catalog";
import type { Gym, Partner, Realization } from "@/data/gyms";
import type { LimitedItem } from "@/data/limited";
import type { Product, ProductLine } from "@/data/products";

export type CatalogData = {
  version: number;
  updatedAt: string;
  categories: Category[];
  lines: ProductLine[];
  products: Product[];
  limited: LimitedItem[];
  experienceCenters: Gym[];
  partners: Partner[];
  realizations: Realization[];
};

export const SEED = seed as unknown as CatalogData;

/** Slug segnaposto: pagina "guscio" per gli elementi aggiunti dal pannello dopo la build. */
export const SHELL_SLUG = "__";

export function createCatalog(data: CatalogData) {
  const subs = data.categories.flatMap((c) => c.subs);
  const getProduct = (slug: string) => data.products.find((p) => p.slug === slug);
  return {
    ...data,
    getProduct,
    productsBySubs: (subIds: string[]) => data.products.filter((p) => subIds.includes(p.sub)),
    productsByLine: (lineId: string) => data.products.filter((p) => p.line === lineId),
    getLine: (slug: string) => data.lines.find((l) => l.slug === slug),
    lineOf: (p: Product) => data.lines.find((l) => l.id === p.line),
    bestSellers: () => data.products.filter((p) => p.images.length && p.category !== "Limited Edition"),
    /** Cerca uno slug tra macro-categorie e sottocategorie. */
    findCategory(slug: string): { category: Category; sub: SubCategory | null } | null {
      for (const c of data.categories) {
        if (c.slug === slug) return { category: c, sub: null };
        const s = c.subs.find((x) => x.slug === slug);
        if (s) return { category: c, sub: s };
      }
      return null;
    },
    allCategorySlugs: () => data.categories.flatMap((c) => [c.slug, ...c.subs.map((s) => s.slug)]),
    categoryOfSub: (subId: string) => data.categories.find((c) => c.subs.some((s) => s.id === subId)),
    getSub: (subId: string) => subs.find((s) => s.id === subId),
    limitedOf: (slug: string) => data.limited.find((l) => l.slug === slug),
    /** Prodotti della Limited Edition nell'ordine scelto nel pannello */
    limitedProducts: () =>
      data.limited.flatMap((l) => {
        const p = getProduct(l.slug);
        return p ? [{ item: l, product: p }] : [];
      }),
    /** Partner raggruppati per regione, regioni in ordine alfabetico */
    partnersByRegion(): { region: string; gyms: Partner[] }[] {
      const map = new Map<string, Partner[]>();
      for (const g of data.partners) map.set(g.region, [...(map.get(g.region) ?? []), g]);
      return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, "it")).map(([region, gyms]) => ({ region, gyms }));
    },
  };
}

export type Catalog = ReturnType<typeof createCatalog>;

/** Catalogo della build: per generateStaticParams e generateMetadata. */
export const seedCatalog = createCatalog(SEED);

/** Parametri statici per una pagina dinamica, più il guscio per gli slug nuovi. */
export const withShell = (slugs: string[]) => [...slugs, SHELL_SLUG].map((slug) => ({ slug }));
