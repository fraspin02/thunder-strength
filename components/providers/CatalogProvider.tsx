"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createCatalog, SEED, SHELL_SLUG, type Catalog, type CatalogData } from "@/lib/catalog";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const CatalogContext = createContext<Catalog>(createCatalog(SEED));

export const useCatalog = () => useContext(CatalogContext);

/**
 * Parte dal catalogo della build (stesso HTML del server, niente errori di idratazione),
 * poi carica quello pubblicato dal pannello. Se il file non c'è (sviluppo, GitHub Pages) resta il seed.
 */
export default function CatalogProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CatalogData>(SEED);

  useEffect(() => {
    // Anteprima GitHub Pages: nessun catalogo pubblicato, si usa il seed
    if (process.env.NEXT_PUBLIC_ADMIN_DEMO === "1") return;
    let alive = true;
    fetch(`${basePath}/content/catalog.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: CatalogData | null) => {
        if (alive && d && Array.isArray(d.products) && d.updatedAt !== SEED.updatedAt) setData(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const catalog = useMemo(() => createCatalog(data), [data]);
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

/**
 * Slug della pagina corrente. Sul guscio (__) lo legge dall'indirizzo, dopo il montaggio:
 * l'hosting serve il guscio per prodotti/categorie/linee aggiunti dopo la build.
 */
export function useRouteSlug(slug: string): string | null {
  const [resolved, setResolved] = useState<string | null>(slug === SHELL_SLUG ? null : slug);
  useEffect(() => {
    if (slug !== SHELL_SLUG) return setResolved(slug);
    const parts = window.location.pathname.split("/").filter(Boolean);
    setResolved(decodeURIComponent(parts[parts.length - 1] ?? ""));
  }, [slug]);
  return resolved;
}

/** Titolo della scheda del browser: segue il catalogo aggiornato (anche sulle pagine "guscio"). */
export function useDocumentTitle(name: string | null | undefined) {
  useEffect(() => {
    if (name) document.title = `${name} — THUNDER STRENGTH`;
  }, [name]);
}
