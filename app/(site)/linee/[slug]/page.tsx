import PageChrome from "@/components/layout/PageChrome";
import LineView from "@/components/views/LineView";
import { seedCatalog, withShell } from "@/lib/catalog";

export function generateStaticParams() {
  return withShell(seedCatalog.lines.map((l) => l.slug));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = seedCatalog.getLine(slug);
  return { title: `${l?.name ?? "Linea"} — THUNDER STRENGTH`, description: l?.intro };
}

export default async function LinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageChrome>
      <LineView slug={slug} />
    </PageChrome>
  );
}
