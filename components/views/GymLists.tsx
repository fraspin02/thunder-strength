"use client";

import { useCatalog } from "@/components/providers/CatalogProvider";

export function ExperienceCenters() {
  const { experienceCenters } = useCatalog();
  return (
    <ul className="mt-10 grid gap-px overflow-hidden rounded-[4px] border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
      {experienceCenters.map((g) => (
        <li key={g.id} className="flex flex-col gap-2 bg-chassis p-6">
          <span className="eyebrow text-[0.6rem] text-red-light">Thunder Official</span>
          <span className="font-display text-2xl font-extrabold uppercase italic leading-none text-white">{g.name}</span>
          <span className="text-sm text-steel-light">
            {g.city} ({g.province})
          </span>
          {g.soon && <span className="plate plate--red mt-2 self-start">Prossima apertura</span>}
        </li>
      ))}
    </ul>
  );
}

export function PartnerRegions() {
  const { partnersByRegion } = useCatalog();
  return (
    <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
      {partnersByRegion().map((r) => (
        <details key={r.region} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between py-5 font-display text-xl font-bold uppercase tracking-wide text-white [&::-webkit-details-marker]:hidden">
            {r.region}
            <span className="text-2xl text-red-light transition-transform group-open:rotate-45" aria-hidden>+</span>
          </summary>
          <ul className="space-y-2 pb-6 text-steel-light">
            {r.gyms.map((g) => (
              <li key={g.id}>
                <span className="text-white">{g.name}</span> – {g.city} ({g.province})
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
