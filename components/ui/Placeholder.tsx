import { BoltOutline } from "@/components/brand/Bolt";

/**
 * Segnaposto scuro coerente col servizio fotografico (grafite + strisce + fulmine in trasparenza).
 * TODO: sostituire con foto ufficiale ovunque venga usato.
 */
export default function Placeholder({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div role="img" aria-label={`${label} (immagine in arrivo)`} className={`ph stripes absolute inset-0 flex items-center justify-center ${className}`}>
      <BoltOutline className="h-1/3 max-h-40 text-steel/15" strokeWidth={0.8} />
      <span className="eyebrow absolute bottom-5 left-5 text-[0.6rem] text-steel/40">Foto in arrivo · {label}</span>
    </div>
  );
}
