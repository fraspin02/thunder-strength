// Definizione delle sezioni del pannello: campi dei moduli (divisi in blocchi), elenchi, valori iniziali.
import type { CatalogData } from "@/lib/catalog";
import { formatPrice } from "@/data/products";
import { STATUS_LABEL } from "@/data/limited";
import type { CollectionName, Item } from "./api";

export const BADGES = ["Nuovo", "Pro", "Best seller", "B2B", "Limited Edition", "Usato"];

type Option = { value: string; label: string };

/** Blocco "Avanzate": chiuso di default */
export const ADVANCED = "Avanzate";

type Base = { name: string; label: string; group: string };
export type Field = Base &
  (
    | { type: "text"; required?: boolean; max?: number; slugFrom?: string; upper?: boolean }
    | { type: "textarea"; max?: number; rows?: number }
    | { type: "number"; required?: boolean; min?: number; max?: number }
    | { type: "price" }
    | { type: "checkbox" }
    | { type: "select"; required?: boolean; options: (c: CatalogData, item: Item) => Option[] }
    | { type: "lines" }
    | { type: "badges" }
    | { type: "image" }
    | { type: "images" }
    | { type: "subs" }
    | { type: "limited" }
  );

export type Section = {
  collection: CollectionName;
  title: string;
  /** "Nuovo prodotto", "Nuova categoria"… */
  newLabel: string;
  /** "il prodotto", "la categoria"… */
  the: string;
  fields: Field[];
  empty: () => Item;
  /** Prepara l'elemento per il modulo (es. aggiunge la scheda Limited Edition) */
  load?: (item: Item, c: CatalogData) => Item;
  /** Completa i campi automatici prima del salvataggio */
  prepare?: (item: Item, c: CatalogData) => Item;
  row: (item: Item, c: CatalogData) => { title: string; meta: string; image?: string | null; muted?: boolean };
  viewUrl?: (item: Item) => string;
  searchable?: boolean;
  duplicable?: boolean;
  filter?: { label: string; options: (c: CatalogData) => Option[]; match: (item: Item, value: string, c: CatalogData) => boolean };
};

const subOptions = (c: CatalogData): Option[] =>
  c.categories.flatMap((cat) => cat.subs.map((s) => ({ value: s.id, label: `${cat.name} › ${s.name}` })));

const slugField = (group = ADVANCED): Field => ({ type: "text", name: "slug", label: "Indirizzo della pagina", required: true, max: 80, slugFrom: "name", group });

export const SECTIONS: Section[] = [
  {
    collection: "products",
    title: "Prodotti",
    newLabel: "Nuovo prodotto",
    the: "il prodotto",
    searchable: true,
    duplicable: true,
    empty: () => ({
      slug: "",
      name: "",
      category: "",
      line: null,
      sub: "",
      description: "",
      price: null,
      priceOnRequest: true,
      images: [],
      specs: { peso: "", ingombro: "", caricoMax: "", materiale: "" },
      badges: [],
      hidden: false,
      limited: null,
    }),
    load: (p, c) => {
      const l = c.limited.find((x) => x.slug === p.slug);
      return { ...p, limited: l ? { status: l.status, pieces: l.pieces, era: l.era, details: l.details } : null };
    },
    prepare: (p, c) => {
      const sub = c.categories.flatMap((x) => x.subs).find((s) => s.id === p.sub);
      return { ...p, category: p.category?.trim() || sub?.name || "" };
    },
    fields: [
      { type: "text", name: "name", label: "Nome", required: true, max: 160, group: "Dati principali" },
      { type: "select", name: "sub", label: "Categoria", required: true, options: subOptions, group: "Dati principali" },
      { type: "select", name: "line", label: "Linea", options: (c) => c.lines.map((l) => ({ value: l.id, label: l.name })), group: "Dati principali" },
      { type: "textarea", name: "description", label: "Descrizione", max: 4000, rows: 6, group: "Dati principali" },
      { type: "price", name: "price", label: "Prezzo in euro, IVA inclusa", group: "Prezzo" },
      { type: "images", name: "images", label: "Foto", group: "Foto" },
      { type: "text", name: "specs.peso", label: "Peso", max: 120, group: "Specifiche tecniche" },
      { type: "text", name: "specs.ingombro", label: "Ingombro (L × P × H)", max: 120, group: "Specifiche tecniche" },
      { type: "text", name: "specs.caricoMax", label: "Carico massimo", max: 120, group: "Specifiche tecniche" },
      { type: "text", name: "specs.materiale", label: "Materiale", max: 120, group: "Specifiche tecniche" },
      { type: "limited", name: "limited", label: "Fa parte della Limited Edition", group: "Limited Edition" },
      { type: "badges", name: "badges", label: "Etichette", group: "Visibilità" },
      { type: "checkbox", name: "hidden", label: "Nascondi dal sito", group: "Visibilità" },
      slugField(),
      { type: "text", name: "category", label: "Etichetta sopra il nome", max: 80, group: ADVANCED },
    ],
    row: (p, c) => {
      const sub = c.categories.flatMap((x) => x.subs).find((s) => s.id === p.sub);
      const price = p.priceOnRequest || p.price === null ? "Prezzo su richiesta" : formatPrice(p.price);
      return { title: p.name, meta: `${sub?.name ?? "—"} · ${price}${p.hidden ? " · Nascosto" : ""}`, image: p.images?.[0] ?? null, muted: p.hidden };
    },
    viewUrl: (p) => `/prodotti/${p.slug}/`,
    filter: {
      label: "Categoria",
      options: subOptions,
      match: (p, v) => p.sub === v,
    },
  },
  {
    collection: "categories",
    title: "Categorie",
    newLabel: "Nuova categoria",
    the: "la categoria",
    empty: () => ({ name: "", short: "", slug: "", intro: "", subs: [] }),
    prepare: (c) => ({ ...c, short: c.short?.trim() || c.name }),
    fields: [
      { type: "text", name: "name", label: "Nome", required: true, max: 120, group: "Dati principali" },
      { type: "text", name: "short", label: "Nome nel menù (breve)", max: 40, group: "Dati principali" },
      { type: "textarea", name: "intro", label: "Introduzione", max: 600, rows: 3, group: "Dati principali" },
      { type: "subs", name: "subs", label: "Sottocategorie", group: "Sottocategorie" },
      slugField(),
    ],
    row: (c) => ({ title: c.name, meta: (c.subs ?? []).map((s: Item) => s.name).join(" · ") || "Nessuna sottocategoria" }),
    viewUrl: (c) => `/categoria/${c.slug}/`,
  },
  {
    collection: "lines",
    title: "Linee",
    newLabel: "Nuova linea",
    the: "la linea",
    empty: () => ({ name: "", slug: "", image: null, product: null, alt: "", intro: "" }),
    prepare: (l) => ({ ...l, alt: l.alt?.trim() || l.name }),
    fields: [
      { type: "text", name: "name", label: "Nome", required: true, max: 120, group: "Dati principali" },
      { type: "textarea", name: "intro", label: "Introduzione", max: 600, rows: 3, group: "Dati principali" },
      { type: "image", name: "image", label: "Foto", group: "Foto" },
      { type: "select", name: "product", label: "Prodotto di riferimento", options: (c) => c.products.map((p) => ({ value: p.slug, label: p.name })), group: ADVANCED },
      { type: "text", name: "alt", label: "Descrizione della foto", max: 200, group: ADVANCED },
      slugField(),
    ],
    row: (l, c) => {
      const n = c.products.filter((p) => p.line === l.id).length;
      return { title: l.name, meta: `${n} ${n === 1 ? "prodotto" : "prodotti"}`, image: l.image };
    },
    viewUrl: (l) => `/linee/${l.slug}/`,
  },
  {
    collection: "limited",
    title: "Limited Edition",
    newLabel: "Aggiungi alla Limited Edition",
    the: "dalla Limited Edition il macchinario",
    empty: () => ({ slug: "", status: "in-arrivo", pieces: 0, era: "", details: [] }),
    fields: [
      {
        type: "select",
        name: "slug",
        label: "Prodotto",
        required: true,
        options: (c, item) =>
          c.products.filter((p) => p.slug === item.slug || !c.limited.some((l) => l.slug === p.slug)).map((p) => ({ value: p.slug, label: p.name })),
        group: "Dati principali",
      },
      { type: "select", name: "status", label: "Stato", required: true, options: () => Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label })), group: "Dati principali" },
      { type: "number", name: "pieces", label: "Pezzi della serie", required: true, min: 0, max: 100000, group: "Dati principali" },
      { type: "text", name: "era", label: "Epoca", max: 80, group: "Dati principali" },
      { type: "lines", name: "details", label: "Dettagli (uno per riga)", group: "Dati principali" },
    ],
    row: (l, c) => {
      const p = c.products.find((x) => x.slug === l.slug);
      return { title: p?.name ?? l.slug, meta: `${STATUS_LABEL[l.status as keyof typeof STATUS_LABEL]} · ${l.pieces} pezzi`, image: p?.images[0] ?? null };
    },
    viewUrl: (l) => `/prodotti/${l.slug}/`,
  },
  {
    collection: "experienceCenters",
    title: "Experience center",
    newLabel: "Nuovo experience center",
    the: "l'experience center",
    empty: () => ({ name: "", city: "", province: "", soon: false }),
    fields: [
      { type: "text", name: "name", label: "Nome della palestra", required: true, max: 120, group: "Dati principali" },
      { type: "text", name: "city", label: "Città", required: true, max: 80, group: "Dati principali" },
      { type: "text", name: "province", label: "Provincia (sigla, es. MI)", required: true, max: 4, upper: true, group: "Dati principali" },
      { type: "checkbox", name: "soon", label: "Prossima apertura", group: "Dati principali" },
    ],
    row: (g) => ({ title: g.name, meta: `${g.city} (${g.province})${g.soon ? " · Prossima apertura" : ""}` }),
  },
  {
    collection: "partners",
    title: "Partner",
    newLabel: "Nuovo partner",
    the: "il partner",
    searchable: true,
    empty: () => ({ region: "", name: "", city: "", province: "" }),
    fields: [
      { type: "text", name: "name", label: "Nome della palestra", required: true, max: 120, group: "Dati principali" },
      { type: "select", name: "region", label: "Regione", required: true, options: () => REGIONS.map((r) => ({ value: r, label: r })), group: "Dati principali" },
      { type: "text", name: "city", label: "Città", required: true, max: 80, group: "Dati principali" },
      { type: "text", name: "province", label: "Provincia (sigla, es. MI)", required: true, max: 4, upper: true, group: "Dati principali" },
    ],
    row: (g) => ({ title: g.name, meta: `${g.region} · ${g.city} (${g.province})` }),
    filter: {
      label: "Regione",
      options: (c) => [...new Set(c.partners.map((p) => p.region))].sort().map((r) => ({ value: r, label: r })),
      match: (p, v) => p.region === v,
    },
  },
  {
    collection: "realizations",
    title: "Realizzazioni",
    newLabel: "Nuova realizzazione",
    the: "la realizzazione",
    duplicable: true,
    empty: () => ({ name: "", city: "", year: new Date().getFullYear(), image: null, machines: [] }),
    fields: [
      { type: "text", name: "name", label: "Palestra", required: true, max: 120, group: "Dati principali" },
      { type: "text", name: "city", label: "Città", required: true, max: 80, group: "Dati principali" },
      { type: "number", name: "year", label: "Anno", required: true, min: 1950, max: 2100, group: "Dati principali" },
      { type: "lines", name: "machines", label: "Macchinari installati (uno per riga)", group: "Dati principali" },
      { type: "image", name: "image", label: "Foto", group: "Foto" },
    ],
    row: (r) => ({ title: r.name, meta: `${r.city} · ${r.year}`, image: r.image }),
  },
];

export const REGIONS = [
  "Abruzzo", "Basilicata", "Calabria", "Campania", "Emilia-Romagna", "Friuli-Venezia Giulia", "Lazio", "Liguria", "Lombardia", "Marche",
  "Molise", "Piemonte", "Puglia", "Sardegna", "Sicilia", "Toscana", "Trentino-Alto Adige", "Umbria", "Valle d'Aosta", "Veneto",
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getPath = (obj: Item, path: string): any => path.split(".").reduce<Item | undefined>((o, k) => o?.[k], obj);

export function setPath(obj: Item, path: string, value: unknown): Item {
  const [head, ...rest] = path.split(".");
  if (!rest.length) return { ...obj, [head]: value };
  return { ...obj, [head]: setPath(obj[head] ?? {}, rest.join("."), value) };
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/×/g, "x")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
