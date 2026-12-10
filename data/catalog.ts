// Categorie del menù principale (macro-categorie con sottocategorie).
// Ogni prodotto in data/products.ts indica la sua sottocategoria nel campo `sub`.

/** image: foto del riquadro nella pagina di categoria (se assente si usa la prima foto prodotto) */
export type SubCategory = { id: string; name: string; slug: string; intro: string; image?: string };
export type Category = {
  id: string;
  name: string;
  /** Etichetta corta per la barra del menù desktop */
  short: string;
  slug: string;
  intro: string;
  subs: SubCategory[];
};

export const categories: Category[] = [
  {
    id: "macchine",
    name: "Macchine da palestra",
    short: "Macchine",
    slug: "macchine-da-palestra",
    intro: "Macchine a carico libero e a pacco pesi per sale professionali, studi e home gym. Anche usato ricondizionato.",
    subs: [
      { id: "carico-libero", name: "Macchine a carico libero", slug: "macchine-carico-libero", intro: "Macchine a dischi con traiettorie studiate per la biomeccanica del movimento." },
      { id: "carico-selezionabile", name: "Macchine a carico selezionabile", slug: "macchine-carico-selezionabile", intro: "Macchine a pacco pesi con regolazioni rapide, per sale ad alto traffico." },
      { id: "macchine-usato", name: "Usato", slug: "macchine-usate", intro: "Macchine usate, revisionate e ricondizionate dai nostri tecnici." },
    ],
  },
  {
    id: "accessori",
    name: "Accessori da palestra",
    short: "Accessori",
    slug: "accessori-da-palestra",
    intro: "Bilancieri, manubri, panche, rack e dischi per completare la sala pesi.",
    subs: [
      { id: "bilancieri", name: "Bilancieri e barre olimpiche", slug: "bilancieri-barre-olimpiche", intro: "Bilancieri olimpici e barre speciali per ogni tipo di allenamento." },
      { id: "manubri", name: "Manubri", slug: "manubri", intro: "Manubri e serie complete per la sala pesi." },
      { id: "panche-rack", name: "Panche / Racks / Stoccaggio", slug: "panche-rack-stoccaggio", intro: "Panche, power rack e rastrelliere per tenere in ordine la sala." },
      { id: "dischi", name: "Pesi a disco", slug: "pesi-a-disco", intro: "Dischi olimpici in ghisa e gommati." },
    ],
  },
  {
    id: "cardio",
    name: "Macchine cardio",
    short: "Cardio",
    slug: "macchine-cardio",
    intro: "Tapis roulant, bike ed ellittiche professionali, nuove e usate.",
    subs: [
      { id: "cardio-nuovo", name: "Nuovo", slug: "cardio-nuovo", intro: "Macchine cardio nuove per uso professionale." },
      { id: "cardio-usato", name: "Usato", slug: "cardio-usato", intro: "Macchine cardio usate, revisionate e ricondizionate." },
    ],
  },
];

export const allCategorySlugs = () => categories.flatMap((c) => [c.slug, ...c.subs.map((s) => s.slug)]);

/** Cerca uno slug tra macro-categorie e sottocategorie. */
export function findCategory(slug: string): { category: Category; sub: SubCategory | null } | null {
  for (const c of categories) {
    if (c.slug === slug) return { category: c, sub: null };
    const s = c.subs.find((x) => x.slug === slug);
    if (s) return { category: c, sub: s };
  }
  return null;
}

export const categoryOfSub = (subId: string) => categories.find((c) => c.subs.some((s) => s.id === subId));
export const getSub = (subId: string) => categories.flatMap((c) => c.subs).find((s) => s.id === subId);
