import Link from "next/link";

/** Elemento non più presente nel catalogo (eliminato o nascosto dal pannello). */
export default function MissingItem() {
  return (
    <div className="container-site flex flex-col items-start gap-6 pb-section pt-16 md:pt-24">
      <p className="eyebrow">404</p>
      <h1 className="h-display text-title">Pagina non trovata</h1>
      <Link href="/prodotti/" className="btn btn-red">
        Tutti i prodotti
      </Link>
    </div>
  );
}
