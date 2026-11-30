"use client";

import { useShop } from "@/components/providers/ShopProvider";
import { type Product } from "@/data/products";
import { waLink } from "@/lib/whatsapp";

/** Azioni scheda prodotto: carrello (→ preventivo) e domanda diretta su WhatsApp. */
export default function ProductActions({ p }: { p: Product }) {
  const { add } = useShop();
  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={() => add(p)} className="btn btn-red w-full">
        Aggiungi al carrello
      </button>
      <a
        href={waLink(`Ciao THUNDER STRENGTH, vorrei informazioni su: ${p.name}.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-outline w-full"
      >
        Chiedi su WhatsApp
      </a>
    </div>
  );
}
