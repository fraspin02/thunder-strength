"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Logo from "@/components/brand/Logo";
import type { CatalogData } from "@/lib/catalog";
import { api, ApiError, IS_DEMO, type Revision } from "./api";
import EntityEditor from "./EntityEditor";
import { btnGhost, btnPrimary, inputCls } from "./fields";
import { SECTIONS } from "./schemas";

type View = (typeof SECTIONS)[number]["collection"] | "history" | "account";

const NAV: { id: View; label: string }[] = [
  ...SECTIONS.map((s) => ({ id: s.collection as View, label: s.title })),
  { id: "history", label: "Cronologia" },
  { id: "account", label: "Account e backup" },
];

const fmtDate = (iso: string) => new Date(iso).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" });

export default function AdminApp() {
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [view, setView] = useState<View>("products");
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const notify = useCallback((text: string, error = false) => {
    setToast({ text, error });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), error ? 6000 : 2500);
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

  function go(v: View) {
    setView(v);
    history.replaceState(null, "", `#${v}`);
    window.scrollTo({ top: 0 });
  }

  if (user === undefined) return <div className="min-h-screen bg-chassis" />;
  if (user === null) return <Login onLogin={setUser} />;

  const section = SECTIONS.find((s) => s.collection === view);

  return (
    <div className="min-h-screen bg-chassis text-white md:flex">
      <aside className="border-b border-white/10 bg-graphite md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-3 px-5 py-5">
          <Logo className="h-7 w-auto" />
          {IS_DEMO && <span className="plate plate--red">Demo</span>}
        </div>
        <nav aria-label="Sezioni" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-y-auto">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => go(n.id)}
              aria-current={view === n.id ? "page" : undefined}
              className={`shrink-0 rounded-[4px] px-3 py-2.5 text-left font-display text-sm font-bold uppercase tracking-[0.08em] transition-colors ${
                view === n.id ? "bg-red text-white" : "text-steel-light hover:bg-white/5 hover:text-white"
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
        <div className="hidden border-t border-white/10 px-5 py-4 text-xs text-steel-light md:block">
          <p className="truncate">{user}</p>
          <div className="mt-3 flex gap-4">
            <a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/`} target="_blank" rel="noopener" className="hover:text-white">
              Vedi il sito
            </a>
            <button type="button" className="hover:text-white" onClick={() => api.logout().finally(() => setUser(null))}>
              Esci
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 py-8 md:px-12 md:py-12">
        {!catalog ? null : section ? (
          <EntityEditor key={section.collection} section={section} catalog={catalog} onCatalog={setCatalog} run={run} />
        ) : view === "history" ? (
          <History onCatalog={setCatalog} run={run} />
        ) : (
          <Account catalog={catalog} onCatalog={setCatalog} run={run} onLogout={() => api.logout().finally(() => setUser(null))} />
        )}
      </main>

      {toast && (
        <div role="status" className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-6 py-3 text-sm shadow-lg ${toast.error ? "bg-red text-white" : "bg-white text-chassis"}`}>
          {toast.text}
        </div>
      )}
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
    <div className="flex min-h-screen items-center justify-center bg-chassis px-5">
      <form onSubmit={submit} className="w-full max-w-sm">
        <div className="flex items-center justify-between">
          <Logo className="h-8 w-auto" />
          {IS_DEMO && <span className="plate plate--red">Demo</span>}
        </div>
        <h1 className="h-display mt-10 text-[2.4rem] leading-none">Accesso</h1>
        {error && (
          <p role="alert" className="mt-6 text-sm text-red-light">
            {error}
          </p>
        )}
        <label className="mt-8 block text-sm text-steel-light">
          Nome utente
          <input className={`${inputCls} mt-1.5`} autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required={!IS_DEMO} />
        </label>
        <label className="mt-4 block text-sm text-steel-light">
          Password
          <input className={`${inputCls} mt-1.5`} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required={!IS_DEMO} />
        </label>
        <button type="submit" className={`${btnPrimary} mt-8 w-full`} disabled={busy}>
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
      <h1 className="h-display text-[2rem] leading-none md:text-[2.6rem]">Cronologia</h1>
      <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {list?.map((r, i) => (
          <li key={r.id} className="flex items-center gap-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-white">{r.summary}</p>
              <p className="text-xs text-steel-light">{fmtDate(r.createdAt)}</p>
            </div>
            {i === 0 ? (
              <span className="eyebrow text-[0.6rem]">Attuale</span>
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
      <h1 className="h-display text-[2rem] leading-none md:text-[2.6rem]">Account e backup</h1>

      <form onSubmit={changePassword} className="mt-10 space-y-4">
        <h2 className="eyebrow">Cambia password</h2>
        {error && (
          <p role="alert" className="text-sm text-red-light">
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

      <section className="mt-14 space-y-4">
        <h2 className="eyebrow">Backup</h2>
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

      <button type="button" className={`${btnGhost} mt-14 md:hidden`} onClick={onLogout}>
        Esci
      </button>
    </div>
  );
}
