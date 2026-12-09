import { STATUS_LABEL, type LimitedStatus } from "@/data/limited";

const DOT: Record<LimitedStatus, string> = {
  disponibile: "bg-emerald-400",
  "in-arrivo": "bg-amber-400",
  esaurito: "bg-steel",
};

/** Etichetta di disponibilità della Limited Edition. */
export default function StatusBadge({ status }: { status: LimitedStatus }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-chassis/80 px-3 py-1.5 font-display text-[0.65rem] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
      <span className={`h-2 w-2 rounded-full ${DOT[status]}`} aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}
