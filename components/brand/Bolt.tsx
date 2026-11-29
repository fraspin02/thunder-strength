// TODO: sostituire con SVG ufficiale (fulmine a stelle e strisce dal brand board)
import { useId, type SVGProps } from "react";

/** Contorno del fulmine (viewBox 0 0 100 160), inclinato di ~12°. */
export const BOLT_PATH = "M36 0 L96 0 L66 62 L92 62 L14 160 L40 90 L8 90 Z";
export const BOLT_VIEWBOX = "0 0 100 160";

/** Stella a 5 punte centrata in (cx, cy) con raggio r */
export function starPoints(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.42;
    pts.push(`${(cx + rr * Math.cos(rad)).toFixed(2)},${(cy + rr * Math.sin(rad)).toFixed(2)}`);
  }
  return pts.join(" ");
}

type BoltProps = SVGProps<SVGSVGElement> & { title?: string; outlined?: boolean };

/** Fulmine pieno: parte alta blu con stella bianca, strisce rosse e bianche sotto. */
export function Bolt({ title, outlined, ...props }: BoltProps) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox={BOLT_VIEWBOX} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} {...props}>
      {title && <title>{title}</title>}
      <defs>
        <clipPath id={`bolt-${id}`}>
          <path d={BOLT_PATH} />
        </clipPath>
      </defs>
      <g clipPath={`url(#bolt-${id})`}>
        <rect width="100" height="160" fill="#FFFFFF" />
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x="0" y={62 + i * 17} width="100" height="8.5" fill="#B31942" />
        ))}
        <rect width="100" height="62" fill="#0A3161" />
        <polygon points={starPoints(58, 30, 14)} fill="#FFFFFF" />
      </g>
      {/* contorno bianco per staccare il fulmine da fondi blu */}
      {outlined && <path d={BOLT_PATH} fill="none" stroke="#FFFFFF" strokeWidth="3" />}
    </svg>
  );
}

/** Solo contorno, per preloader e CTA finale (stroke disegnabile). */
export function BoltOutline({ strokeWidth = 1, ...props }: SVGProps<SVGSVGElement> & { strokeWidth?: number }) {
  return (
    <svg viewBox="-4 -4 108 168" aria-hidden {...props}>
      <path d={BOLT_PATH} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="miter" data-bolt-stroke />
    </svg>
  );
}

export function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={className}>
      <polygon points={starPoints(10, 10.6, 9.5)} fill="currentColor" />
    </svg>
  );
}
