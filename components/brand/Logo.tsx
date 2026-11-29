// TODO: sostituire con SVG ufficiale (logo dal brand board). Versione negativa per fondi scuri.
import { Bolt } from "./Bolt";

type LogoProps = { className?: string; compact?: boolean };

/** Fulmine + "THUNDER" su una riga e "S T R E N G T H" spaziato sotto (rosso chiaro su scuro). */
export default function Logo({ className = "", compact = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Bolt className="h-9 w-auto shrink-0 md:h-10" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.35rem] font-black italic tracking-[-0.01em] text-white md:text-[1.5rem]">
            THUNDER
          </span>
          <span className="mt-[3px] pl-[2px] font-display text-[0.56rem] font-semibold tracking-[0.52em] text-red-light md:text-[0.62rem]">
            STRENGTH
          </span>
        </span>
      )}
      <span className="sr-only">Thunder Strength</span>
    </span>
  );
}
