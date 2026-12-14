"use client";

import Image from "next/image";
import { useCatalog } from "@/components/providers/CatalogProvider";
import Placeholder from "@/components/ui/Placeholder";

export default function RealizationsList() {
  const { realizations } = useCatalog();
  return (
  <ul className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
    {realizations.map((r) => (
      <li key={r.id}>
        <article>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-graphite">
            {r.image ? (
              <Image src={r.image} alt={`${r.name}, ${r.city}`} fill sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />
            ) : (
              <Placeholder label={r.name} />
            )}
          </div>
          <p className="eyebrow mt-5 text-[0.6rem]">
            {r.city} · {r.year}
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold uppercase italic leading-none text-white">{r.name}</h2>
          <p className="mt-3 text-sm text-steel-light">{r.machines.join(" · ")}</p>
        </article>
      </li>
    ))}
  </ul>
  );
}
