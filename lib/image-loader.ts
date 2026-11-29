"use client";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Loader per l'export statico: serve i file di /public così come sono, con il basePath davanti. */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  // ?w= evita l'avviso di Next sul loader che ignora la larghezza; i file statici non ne risentono
  const url = src.startsWith("/") ? `${basePath}${src}` : src;
  return `${url}?w=${width}`;
}
