"use client";

import { useId, useState } from "react";
import { useShop } from "@/components/providers/ShopProvider";
import { FRAME_COLORS, SEAT_COLORS, type LimitedItem, type Swatch } from "@/data/limited";
import type { Product } from "@/data/products";
import { waLink } from "@/lib/whatsapp";

function Swatches({ title, list, value, onChange }: { title: string; list: Swatch[]; value: string; onChange: (v: string) => void }) {
  const group = useId();
  return (
    <fieldset>
      <legend className="eyebrow text-[0.62rem]">
        {title}: <span className="text-white">{value}</span>
      </legend>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {list.map((c) => (
          <label key={c.name} className="cursor-pointer" title={c.name}>
            <input type="radio" name={group} value={c.name} checked={value === c.name} onChange={() => onChange(c.name)} className="peer sr-only" />
            <span
              className="block h-8 w-8 rounded-full border border-white/25 ring-offset-2 ring-offset-chassis transition peer-checked:ring-2 peer-checked:ring-red peer-focus-visible:ring-2 peer-focus-visible:ring-white"
              style={{ backgroundColor: c.hex }}
            />
            <span className="sr-only">{c.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Disponibile: aggiunta al carrello. In arrivo: scelta colori telaio/seduta e preordine (aggiunge al carrello con i colori scelti). */
export default function LimitedActions({ p, item }: { p: Product; item: LimitedItem }) {
  const { add } = useShop();
  const [frame, setFrame] = useState(FRAME_COLORS[0].name);
  const [seat, setSeat] = useState(SEAT_COLORS[0].name);

  if (item.status === "esaurito") {
    return (
      <a href={waLink(`Ciao THUNDER STRENGTH, la ${p.name} Limited Edition è esaurita: ci saranno altre serie?`)} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full">
        Chiedi su WhatsApp
      </a>
    );
  }

  if (item.status === "disponibile") {
    return (
      <button type="button" onClick={() => add(p)} className="btn btn-red w-full">
        Aggiungi al carrello
      </button>
    );
  }

  return (
    <div className="space-y-6">
      <Swatches title="Telaio" list={FRAME_COLORS} value={frame} onChange={setFrame} />
      <Swatches title="Seduta" list={SEAT_COLORS} value={seat} onChange={setSeat} />
      <button type="button" onClick={() => add(p, `Telaio ${frame} · Seduta ${seat}`)} className="btn btn-red w-full">
        Preordina
      </button>
    </div>
  );
}
