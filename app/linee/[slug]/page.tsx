import { notFound } from "next/navigation";
import PageChrome from "@/components/layout/PageChrome";
import Archive from "@/components/shop/Archive";
import { getLine, productLines, productsByLine } from "@/data/products";

export function generateStaticParams() {
  return productLines.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = getLine(slug);
  return { title: `${l?.name ?? "Linea"} — THUNDER STRENGTH`, description: l?.intro };
}

export default async function LinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const line = getLine(slug);
  if (!line) notFound();
  return (
    <PageChrome>
      <Archive
        title={line.name}
        intro={line.intro}
        crumbs={[{ label: "Prodotti", href: "/prodotti/" }, { label: line.name }]}
        filters={[
          { label: "Tutti", href: "/prodotti/", active: false },
          ...productLines.map((l) => ({ label: l.name, href: `/linee/${l.slug}/`, active: l.id === line.id })),
        ]}
        items={productsByLine(line.id)}
      />
    </PageChrome>
  );
}
