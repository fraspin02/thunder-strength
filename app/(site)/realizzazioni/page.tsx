import PageChrome from "@/components/layout/PageChrome";
import PageIntro from "@/components/layout/PageIntro";
import RealizationsList from "@/components/views/RealizationsList";

export const metadata = {
  title: "Realizzazioni — THUNDER STRENGTH",
  description: "Le palestre allestite con le attrezzature THUNDER STRENGTH.",
};

export default function RealizationsPage() {
  return (
    <PageChrome>
      <div className="container-site pb-section pt-10 md:pt-16">
        <PageIntro crumbs={[{ label: "Chi siamo", href: "/chi-siamo/" }, { label: "Realizzazioni" }]} title="Realizzazioni">
          <p>Le palestre che hanno scelto le attrezzature THUNDER STRENGTH.</p>
        </PageIntro>

        <RealizationsList />
      </div>
    </PageChrome>
  );
}
