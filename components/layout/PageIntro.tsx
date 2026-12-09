import Link from "next/link";
import type { ReactNode } from "react";

export type Crumb = { label: string; href?: string };

/** Percorso + titolo + testo introduttivo delle pagine interne. */
export default function PageIntro({ crumbs, title, children, aside }: { crumbs: Crumb[]; title: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <>
      <nav aria-label="Percorso" className="eyebrow text-[0.62rem]">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-white">Home</Link></li>
          {crumbs.map((c) => (
            <li key={c.label} className="flex items-center gap-2">
              <span aria-hidden>/</span>
              {c.href ? (
                <Link href={c.href} className="hover:text-white">{c.label}</Link>
              ) : (
                <span aria-current="page" className="text-white">{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="h-display text-mega">{title}</h1>
          {children && <div className="mt-5 max-w-2xl space-y-4 leading-relaxed text-steel-light">{children}</div>}
        </div>
        {aside}
      </div>
    </>
  );
}
