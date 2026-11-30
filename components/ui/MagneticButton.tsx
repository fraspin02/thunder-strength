"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { useMagnetic } from "@/hooks/useMagnetic";

type Variant = "red" | "outline" | "ghost-blue";

// Classi letterali (Tailwind non rileva nomi costruiti dinamicamente)
const VARIANT: Record<Variant, string> = { red: "btn-red", outline: "btn-outline", "ghost-blue": "btn-ghost-blue" };

type Props = {
  children: ReactNode;
  variant?: Variant;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
  arrow?: boolean;
  ariaLabel?: string;
};

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 12h15M13 6l6 6-6 6" strokeLinecap="square" />
    </svg>
  );
}

/** Bottone magnetico con riempimento diagonale. */
export default function MagneticButton({ children, variant = "red", href, onClick, type = "button", className = "", arrow, ariaLabel }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  useMagnetic(ref);
  const cls = `btn ${VARIANT[variant]} ${className}`;
  const inner = (
    <span data-magnetic-inner className="inline-flex items-center gap-3">
      {children}
      {arrow && <Arrow />}
    </span>
  );
  return (
    <span ref={ref} className="inline-block will-change-transform">
      {href && /^https?:/.test(href) ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={ariaLabel}>
          {inner}
        </a>
      ) : href ? (
        <Link href={href} className={cls} aria-label={ariaLabel}>
          {inner}
        </Link>
      ) : (
        <button type={type} onClick={onClick} className={cls} aria-label={ariaLabel}>
          {inner}
        </button>
      )}
    </span>
  );
}
