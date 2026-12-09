import { formatPrice } from "@/data/products";
import { SITE } from "@/data/site";
import type { CartLine } from "@/components/providers/ShopProvider";

// Numero WhatsApp per i preventivi (formato internazionale, solo cifre, senza + né spazi)
export const WHATSAPP_NUMBER = SITE.whatsapp;

export function waLink(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/** Messaggio precompilato con il contenuto del carrello. */
export function cartQuoteMessage(lines: CartLine[], subtotal: number) {
  const rows = lines.map(({ product: p, qty, option }) => {
    const price = p.price && !p.priceOnRequest ? formatPrice(p.price * qty) : "prezzo su richiesta";
    return `• ${qty} × ${p.name}${option ? ` (${option})` : ""} — ${price}`;
  });
  const onRequest = lines.some((l) => l.product.priceOnRequest || l.product.price === null);
  return [
    "Ciao THUNDER STRENGTH, vorrei un preventivo per:",
    "",
    ...rows,
    "",
    `Totale indicativo: ${formatPrice(subtotal)}${onRequest ? " + articoli su richiesta" : ""}`,
    "",
    "Nome:",
    "Città / CAP di consegna:",
  ].join("\n");
}

export const B2B_MESSAGE = [
  "Ciao THUNDER STRENGTH, vorrei un preventivo per allestire una palestra.",
  "",
  "Tipo di struttura (palestra, studio, home gym):",
  "Metri quadri indicativi:",
  "Città:",
].join("\n");

export const CONTACT_EMAIL = SITE.email;
export const PHONE_DISPLAY = SITE.phones[0].display;
export const PHONE_TEL = SITE.phones[0].tel;
