import PageChrome from "@/components/layout/PageChrome";
import PageIntro from "@/components/layout/PageIntro";
import LimitedGrid from "@/components/views/LimitedGrid";
import { LIMITED_INTRO, PREORDER_NOTE } from "@/data/limited";

export const metadata = {
  title: "Limited Edition Line — THUNDER STRENGTH",
  description: "Rivisitazione in serie limitata dei macchinari più ricercati della golden era del bodybuilding.",
};

export default function LimitedEditionPage() {
  return (
    <PageChrome>
      <div className="container-site pb-section pt-10 md:pt-16">
        <PageIntro crumbs={[{ label: "Limited Edition" }]} title={<>Limited Edition <span className="text-red">Line</span></>}>
          {LIMITED_INTRO.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <p className="text-white">{PREORDER_NOTE}</p>
        </PageIntro>

        <LimitedGrid />
      </div>
    </PageChrome>
  );
}
