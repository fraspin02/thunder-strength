// Collegamento del pannello al backend PHP (api/index.php) oppure, sull'anteprima GitHub Pages,
// a una versione dimostrativa che lavora solo in memoria e non salva nulla.
import { SEED, type CatalogData } from "@/lib/catalog";

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const IS_DEMO = process.env.NEXT_PUBLIC_ADMIN_DEMO === "1";

export type CollectionName = "categories" | "lines" | "products" | "limited" | "experienceCenters" | "partners" | "realizations";
export const KEY_OF: Record<CollectionName, string> = {
  categories: "id",
  lines: "id",
  products: "id",
  limited: "slug",
  experienceCenters: "id",
  partners: "id",
  realizations: "id",
};

export type Revision = { id: number; createdAt: string; summary: string };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Item = Record<string, any>;

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export interface AdminApi {
  me(): Promise<string | null>;
  login(username: string, password: string): Promise<string>;
  logout(): Promise<void>;
  catalog(): Promise<CatalogData>;
  save(collection: CollectionName, item: Item, originalKey: string | null): Promise<CatalogData>;
  remove(collection: CollectionName, key: string): Promise<CatalogData>;
  reorder(collection: CollectionName, keys: string[]): Promise<CatalogData>;
  upload(file: File): Promise<string>;
  revisions(): Promise<Revision[]>;
  revert(id: number): Promise<CatalogData>;
  changePassword(current: string, password: string): Promise<void>;
  importCatalog(data: unknown): Promise<CatalogData>;
  backupUrl(): string | null;
}

/* ---------------- PHP ---------------- */

function phpApi(): AdminApi {
  let csrf = "";
  const url = (r: string) => `${basePath}/api/index.php?r=${r}`;

  async function call<T>(r: string, init?: { body?: unknown; form?: FormData; method?: string }): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (csrf) headers["X-CSRF-Token"] = csrf;
    let body: BodyInit | undefined;
    if (init?.form) body = init.form;
    else if (init?.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(init.body);
    }
    let res: Response;
    try {
      res = await fetch(url(r), { method: init?.method ?? (body ? "POST" : "GET"), headers, body, credentials: "same-origin", cache: "no-store" });
    } catch {
      throw new ApiError("Connessione non riuscita: controlla la rete.", 0);
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(data?.error ?? `Errore ${res.status}`, res.status);
    if (data?.csrf) csrf = data.csrf;
    return data as T;
  }

  return {
    async me() {
      try {
        return (await call<{ user: string }>("me")).user;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    async login(username, password) {
      return (await call<{ user: string }>("login", { body: { username, password } })).user;
    },
    async logout() {
      await call("logout", { body: {} });
      csrf = "";
    },
    catalog: () => call<CatalogData>("catalog"),
    async save(collection, item, originalKey) {
      return (await call<{ catalog: CatalogData }>("save", { body: { collection, item, originalKey } })).catalog;
    },
    async remove(collection, key) {
      return (await call<{ catalog: CatalogData }>("delete", { body: { collection, key } })).catalog;
    },
    async reorder(collection, keys) {
      return (await call<{ catalog: CatalogData }>("reorder", { body: { collection, keys } })).catalog;
    },
    async upload(file) {
      const form = new FormData();
      form.append("file", file);
      return (await call<{ path: string }>("upload", { form })).path;
    },
    async revisions() {
      return (await call<{ revisions: Revision[] }>("revisions")).revisions;
    },
    async revert(id) {
      return (await call<{ catalog: CatalogData }>("revert", { body: { id } })).catalog;
    },
    async changePassword(current, password) {
      await call("password", { body: { current, password } });
    },
    async importCatalog(data) {
      return (await call<{ catalog: CatalogData }>("import", { body: data })).catalog;
    },
    backupUrl: () => url("backup"),
  };
}

/* ---------------- Demo (GitHub Pages) ---------------- */

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

function demoApi(): AdminApi {
  let data: CatalogData = structuredClone(SEED);
  let user: string | null = null;
  const history: (Revision & { data: CatalogData })[] = [{ id: 1, createdAt: SEED.updatedAt, summary: "Catalogo iniziale", data: structuredClone(SEED) }];
  const wait = () => new Promise((r) => setTimeout(r, 150));

  function commit(next: CatalogData, summary: string) {
    next.updatedAt = new Date().toISOString();
    data = next;
    history.unshift({ id: history[0].id + 1, createdAt: next.updatedAt, summary, data: structuredClone(next) });
    return structuredClone(data);
  }

  return {
    async me() {
      return user;
    },
    async login(username) {
      await wait();
      user = username || "demo";
      return user;
    },
    async logout() {
      user = null;
    },
    async catalog() {
      return structuredClone(data);
    },
    async save(collection, item, originalKey) {
      await wait();
      const next = structuredClone(data);
      const key = KEY_OF[collection];
      const list = next[collection] as Item[];
      const hasLimited = collection === "products" && "limited" in item;
      const { limited, ...rest } = item;
      if (collection === "products") item = rest;
      if (originalKey === null) {
        if (key === "id" && !item.id) item.id = slugify(item.slug || item.name || "nuovo") || `item-${Date.now()}`;
        while (list.some((x) => x[key] === item[key])) item[key] = `${item[key]}-2`;
        list.push(item);
      } else {
        const i = list.findIndex((x) => x[key] === originalKey);
        if (i < 0) throw new ApiError("Elemento non trovato.", 422);
        if (collection === "products" && list[i].slug !== item.slug)
          next.limited.forEach((l) => l.slug === list[i].slug && (l.slug = item.slug));
        list[i] = item;
      }
      if (hasLimited) {
        const at = next.limited.findIndex((l) => l.slug === item.slug);
        if (!limited) {
          if (at >= 0) next.limited.splice(at, 1);
        } else if (at >= 0) next.limited[at] = { ...limited, slug: item.slug };
        else next.limited.push({ ...limited, slug: item.slug });
      }
      return commit(next, `${originalKey === null ? "Aggiunto" : "Modificato"}: ${item.name ?? item.slug ?? ""}`);
    },
    async remove(collection, key) {
      await wait();
      const next = structuredClone(data);
      const k = KEY_OF[collection];
      (next[collection] as Item[]).splice((next[collection] as Item[]).findIndex((x) => x[k] === key), 1);
      return commit(next, "Eliminato un elemento");
    },
    async reorder(collection, keys) {
      const next = structuredClone(data);
      const k = KEY_OF[collection];
      const list = next[collection] as Item[];
      (next as unknown as Record<string, Item[]>)[collection] = keys.map((key) => list.find((x) => x[k] === key)!);
      return commit(next, "Cambiato ordine");
    },
    async upload(file) {
      return URL.createObjectURL(file);
    },
    async revisions() {
      return history.map(({ id, createdAt, summary }) => ({ id, createdAt, summary }));
    },
    async revert(id) {
      const rev = history.find((r) => r.id === id);
      if (!rev) throw new ApiError("Versione non trovata.", 422);
      return commit(structuredClone(rev.data), `Ripristinata la versione del ${rev.createdAt}`);
    },
    async changePassword() {
      await wait();
    },
    async importCatalog(d) {
      return commit(d as CatalogData, "Importato catalogo da backup");
    },
    backupUrl: () => null,
  };
}

export const api: AdminApi = IS_DEMO ? demoApi() : phpApi();
