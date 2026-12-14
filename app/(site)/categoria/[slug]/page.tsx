import PageChrome from "@/components/layout/PageChrome";
import CategoryView from "@/components/views/CategoryView";
import { seedCatalog, withShell } from "@/lib/catalog";

export function generateStaticParams() {
  return withShell(seedCatalog.allCategorySlugs());
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = seedCatalog.findCategory(slug);
  const name = f?.sub?.name ?? f?.category.name ?? "Categoria";
  return { title: `${name} — THUNDER STRENGTH`, description: f?.sub?.intro ?? f?.category.intro };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageChrome>
      <CategoryView slug={slug} />
    </PageChrome>
  );
}
