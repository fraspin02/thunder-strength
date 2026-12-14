// Tipi delle categorie del menù (macro-categorie con sottocategorie).
// Ogni prodotto indica la sua sottocategoria nel campo `sub`. Dati in lib/catalog.ts.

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
