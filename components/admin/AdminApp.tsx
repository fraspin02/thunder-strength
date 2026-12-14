"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { CatalogData } from "@/lib/catalog";
import { api, ApiError, IS_DEMO, type Revision } from "./api";
import EntityEditor from "./EntityEditor";
import { btnGhost, btnPrimary, inputCls } from "./fields";
import { SECTIONS } from "./schemas";
import { confirmLeave, setUnsaved } from "./unsaved";

type View = (typeof SECTIONS)[number]["collection"] | "home" | "history" | "account";

const NAV: { id: View; label: string }[] = [
  { id: "home", label: "Home" },
  ...SECTIONS.map((s) => ({ id: s.collection as View, label: s.title })),
  { id: "history", label: "Cronologia" },
  { id: "account", label: "Account e backup" },
];

const siteBase = process.env.NEXT_PUBLIC_BASE_PATH || "";
const fmtDate = (iso: string) => new Date(iso).toLocaleString("it-IT", { dateStyle: "medium", timeStyle: "short" });

export default function AdminApp() {
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [view, setView] = useState<View>("home");
  const [newToken, setNewToken] = useState(0);
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const notify = useCallback((text: string, error = false) => {
    setToast({ text, error });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), error ? 7000 : 2500);
  }, []);

  const run = useCallback(
    async <T,>(fn: () => Promise<T>, okMessage?: string): Promise<T | undefined> => {
      try {
        const r = await fn();
        if (okMessage) notify(okMessage);
        return r;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) setUser(null);
        notify(e instanceof Error ? e.message : "Operazione non riuscita.", true);
        return undefined;
      }
    },
    [notify],
  );

  useEffect(() => {
    api.me().then(setUser, () => setUser(null));
    const fromHash = window.location.hash.slice(1) as View;
    if (NAV.some((n) => n.id === fromHash)) setView(fromHash);
  }, []);

  useEffect(() => {
    if (user) run(() => api.catalog()).then((c) => c && setCatalog(c));
  }, [user, run]);

  function go(v: View, startNew = false) {
    if (!confirmLeave()) return;
    setUnsaved(false);
    setView(v);
    setNewToken(startNew ? Date.now() : 0);
    history.replaceState(null, "", `#${v}`);
    window.scrollTo({ top: 0 });
  }

  const logout = () => {
    if (confirmLeave()) api.logout().finally(() => setUser(null));
  };

  if (user === undefined) return <div className="min-h-screen bg-neutral-100" />;
  if (user === null) return <Login onLogin={setUser} />;

  const section = SECTIONS.find((s) => s.collection === view);

  return (
    <div className="min-h-screen bg-neutral-100 font-sans text-neutral-900 antialiased md:flex" style={{ colorScheme: "light" }}>
      <aside className="border-b border-neutral-200 bg-white md:fixed md:inset-y-0 md:left-0 md:flex md:w-60 md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <span className="text-lg font-bold">THUNDER STRENGTH</span>
          {IS_DEMO && <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Demo</span>}
        </div>
        <nav aria-label="Sezioni" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-y-auto">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => go(n.id)}
              aria-current={view === n.id ? "page" : undefined}
              className={`shrink-0 rounded-md px-3 py-2.5 text-left text-[0.95rem] transition-colors ${
                view === n.id ? "bg-blue-600 font-semibold text-white" : "text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
        <div className="hidden border-t border-neutral-200 px-5 py-4 text-sm text-neutral-600 md:block">
          <p className="truncate">Accesso: {user}</p>
          <div className="mt-2 flex gap-4">
            <a href={`${siteBase}/`} target="_blank" rel="noopener" className="text-blue-700 hover:underline">
              Vedi il sito ↗
            </a>
            <button type="button" className="text-blue-700 hover:underline" onClick={logout}>
              Esci
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 py-6 md:ml-60 md:px-10 md:py-10">
        {!catalog ? (
          <p className="text-neutral-500">Caricamento…</p>
        ) : view === "home" ? (
          <Home catalog={catalog} go={go} />
        ) : section ? (
          <EntityEditor key={`${section.collection}-${newToken}`} section={section} catalog={catalog} onCatalog={setCatalog} run={run} startNew={newToken > 0} />
        ) : view === "history" ? (
          <History onCatalog={setCatalog} run={run} />
        ) : (
          <Account catalog={catalog} onCatalog={setCatalog} run={run} onLogout={logout} />
        )}
      </main>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-md px-5 py-3 text-base font-medium shadow-lg ${toast.error ? "bg-red-700 text-white" : "bg-green-700 text-white"}`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

function Home({ catalog, go }: { catalog: CatalogData; go: (v: View, startNew?: boolean) => void }) {
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold">Home</h1>
      <p className="mt-1 text-sm text-neutral-500">Ultima modifica: {fmtDate(catalog.updatedAt)}</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => {
          const n = (catalog[s.collection] as unknown[]).length;
          return (
            <li key={s.collection} className="flex flex-col rounded-lg border border-neutral-200 bg-white p-5">
              <button type="button" className="text-left" onClick={() => go(s.collection)}>
                <span className="block text-3xl font-bold text-neutral-900">{n}</span>
                <span className="mt-1 block text-base font-medium text-neutral-700 hover:text-blue-700">{s.title}</span>
              </button>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={btnGhost} onClick={() => go(s.collection)}>
                  Apri
                </button>
                <button type="button" className={btnPrimary} onClick={() => go(s.collection, true)}>
                  + Aggiungi
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Login({ onLogin }: { onLogin: (u: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      onLogin(await api.login(username.trim(), password));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Accesso non riuscito.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-100 px-5 font-sans text-neutral-900" style={{ colorScheme: "light" }}>
      <form onSubmit={submit} className="w-full max-w-sm rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold">THUNDER STRENGTH</span>
          {IS_DEMO && <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Demo</span>}
        </div>
        <h1 className="mt-6 text-2xl font-bold">Accesso al pannello</h1>
        {error && (
          <p role="alert" className="mt-4 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        <label className="mt-6 block text-sm font-medium">
          Nome utente
          <input className={`${inputCls} mt-1.5`} autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Password
          <input className={`${inputCls} mt-1.5`} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" className={`${btnPrimary} mt-6 w-full`} disabled={busy}>
          {busy ? "Accesso…" : "Entra"}
        </button>
      </form>
    </div>
  );
}

type PanelProps = {
  onCatalog: (c: CatalogData) => void;
  run: <T>(fn: () => Promise<T>, okMessage?: string) => Promise<T | undefined>;
};

function History({ onCatalog, run }: PanelProps) {
  const [list, setList] = useState<Revision[] | null>(null);
  const load = useCallback(() => run(() => api.revisions()).then((r) => r && setList(r)), [run]);
  useEffect(() => {
    load();
  }, [load]);

  async function revert(r: Revision) {
    if (!window.confirm(`Ripristinare il catalogo com'era il ${fmtDate(r.createdAt)}?`)) return;
    const c = await run(() => api.revert(r.id), "Versione ripristinata");
    if (c) {
      onCatalog(c);
      load();
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">Cronologia</h1>
      <ul className="mt-6 divide-y divide-neutral-200 overflow-hidden rounded-lg border border-neutral-200 bg-white">
        {list?.map((r, i) => (
          <li key={r.id} className="flex items-center gap-4 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-base text-neutral-900">{r.summary}</p>
              <p className="text-sm text-neutral-500">{fmtDate(r.createdAt)}</p>
            </div>
            {i === 0 ? (
              <span className="text-sm font-medium text-green-700">Versione attuale</span>
            ) : (
              <button type="button" className={btnGhost} onClick={() => revert(r)}>
                Ripristina
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Account({ catalog, onCatalog, run, onLogout }: PanelProps & { catalog: CatalogData; onLogout: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (next.length < 10) return setError("La nuova password deve avere almeno 10 caratteri.");
    if (next !== repeat) return setError("Le due password non coincidono.");
    const ok = await run(() => api.changePassword(current, next).then(() => true), "Password aggiornata");
    if (ok) {
      setCurrent("");
      setNext("");
      setRepeat("");
    }
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `thunder-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importFile(files: FileList | null) {
    const f = files?.[0];
    if (fileRef.current) fileRef.current.value = "";
    if (!f) return;
    let data: unknown;
    try {
      data = JSON.parse(await f.text());
    } catch {
      return run(() => Promise.reject(new Error("Il file non è un backup valido (catalog.json).")));
    }
    if (!window.confirm("Sostituire tutto il catalogo con quello del backup? La versione attuale resta nella cronologia.")) return;
    const c = await run(() => api.importCatalog(data), "Backup importato");
    if (c) onCatalog(c);
  }

  const backupUrl = api.backupUrl();

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold">Account e backup</h1>

      <form onSubmit={changePassword} className="mt-6 space-y-4 rounded-lg border border-neutral-200 bg-white p-5">
        <h2 className="text-lg font-semibold">Cambia password</h2>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <input className={inputCls} type="password" placeholder="Password attuale" aria-label="Password attuale" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        <input className={inputCls} type="password" placeholder="Nuova password (almeno 10 caratteri)" aria-label="Nuova password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        <input className={inputCls} type="password" placeholder="Ripeti la nuova password" aria-label="Ripeti la nuova password" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
        <button type="submit" className={btnPrimary}>
          Aggiorna password
        </button>
      </form>

      <section className="mt-6 space-y-4 rounded-lg border border-neutral-200 bg-white p-5">
        <h2 className="text-lg font-semibold">Backup</h2>
        <div className="flex flex-wrap gap-3">
          {backupUrl ? (
            <a href={backupUrl} className={btnPrimary}>
              Scarica backup
            </a>
          ) : (
            <button type="button" className={btnPrimary} onClick={downloadJson}>
              Scarica backup
            </button>
          )}
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => importFile(e.target.files)} />
          <button type="button" className={btnGhost} onClick={() => fileRef.current?.click()}>
            Importa catalog.json
          </button>
        </div>
      </section>

      <button type="button" className={`${btnGhost} mt-6 md:hidden`} onClick={onLogout}>
        Esci
      </button>
    </div>
  );
}
