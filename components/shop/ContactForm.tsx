"use client";

import { useState, type FormEvent } from "react";
import { CONTACT_EMAIL } from "@/lib/whatsapp";

const input =
  "peer w-full border-0 border-b border-white/30 bg-transparent px-0 pb-3 pt-6 text-lg text-white outline-none transition-colors focus:border-red focus-visible:outline-none";
const label =
  "pointer-events-none absolute left-0 top-6 origin-left text-lg text-steel transition-all duration-500 ease-expo-out peer-focus:top-0 peer-focus:text-xs peer-focus:tracking-[0.2em] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:tracking-[0.2em]";

const TYPES = ["Home gym", "Palestra", "Studio / PT", "Altro"];

function Field({ id, name, type = "text", required, autoComplete, children }: { id: string; name: string; type?: string; required?: boolean; autoComplete?: string; children: string }) {
  return (
    <div className="relative">
      <input id={id} name={name} type={type} required={required} autoComplete={autoComplete} placeholder=" " className={input} />
      <label htmlFor={id} className={label}>
        {children}
        {required && <span className="text-red-light"> *</span>}
      </label>
    </div>
  );
}

/** Form contatti: compone l'email nel programma di posta dell'utente (sito statico, nessun backend). */
// TODO: per l'invio diretto senza client di posta collegare un servizio form (es. Formspree / Web3Forms)
export default function ContactForm() {
  const [type, setType] = useState(TYPES[0]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const body = [
      `Nome: ${get("nome")}`,
      `Email: ${get("email")}`,
      get("telefono") ? `Telefono: ${get("telefono")}` : null,
      `Tipo: ${type}`,
      "",
      get("messaggio"),
    ]
      .filter((l) => l !== null)
      .join("\n");
    const subject = `Richiesta informazioni — ${get("nome")}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="grid gap-8 sm:grid-cols-2">
        <Field id="c-nome" name="nome" required autoComplete="name">Nome e cognome</Field>
        <Field id="c-email" name="email" type="email" required autoComplete="email">Email</Field>
      </div>
      <Field id="c-tel" name="telefono" type="tel" autoComplete="tel">Telefono</Field>

      <fieldset>
        <legend className="eyebrow mb-4 text-[0.62rem]">Per</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="tipo" value={t} checked={type === t} onChange={() => setType(t)} className="peer sr-only" />
              <span className="inline-flex h-10 items-center rounded-full border border-white/15 px-5 font-display text-xs font-bold uppercase tracking-[0.14em] text-white/80 transition-colors hover:border-white/50 peer-checked:border-red peer-checked:bg-red peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red-light">
                {t}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="relative">
        <textarea id="c-msg" name="messaggio" required rows={5} placeholder=" " className={`${input} resize-y`} />
        <label htmlFor="c-msg" className={label}>
          Messaggio<span className="text-red-light"> *</span>
        </label>
      </div>

      <label className="flex items-start gap-3 text-sm text-steel-light">
        <input type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-[#B31942]" />
        <span>
          Ho letto l&apos;<a href="#" className="underline underline-offset-4 hover:text-white">informativa privacy</a> e acconsento al trattamento dei dati.
        </span>
      </label>

      <button type="submit" className="btn btn-red w-full sm:w-auto">
        Invia email
      </button>
    </form>
  );
}
