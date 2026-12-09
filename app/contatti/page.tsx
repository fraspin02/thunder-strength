import PageChrome from "@/components/layout/PageChrome";
import ContactForm from "@/components/shop/ContactForm";
import IconWhatsApp from "@/components/ui/IconWhatsApp";
import { SITE } from "@/data/site";
import { CONTACT_EMAIL, waLink } from "@/lib/whatsapp";

export const metadata = { title: "Contatti — THUNDER STRENGTH" };

export default function ContactPage() {
  return (
    <PageChrome>
      <div className="container-site pb-section pt-10 md:pt-16">
        <p className="eyebrow flex items-center gap-4">
          <span className="h-px w-10 bg-red" aria-hidden /> Contatti
        </p>
        <h1 className="h-display mt-6 text-mega">Parliamone</h1>

        <div className="mt-14 grid gap-16 lg:grid-cols-12 lg:gap-20">
          <aside className="lg:col-span-5">
            <a
              href={waLink("Ciao THUNDER STRENGTH, vorrei informazioni.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-red w-full !py-5 text-base"
            >
              <IconWhatsApp className="h-6 w-6" /> Scrivici su WhatsApp
            </a>

            <dl className="mt-12 divide-y divide-white/10 border-y border-white/10">
              <div className="flex items-baseline justify-between gap-6 py-5">
                <dt className="eyebrow text-[0.62rem]">Telefono</dt>
                <dd className="flex flex-col items-end gap-1">
                  {SITE.phones.map((ph) => (
                    <a key={ph.tel} href={`tel:${ph.tel}`} className="link-line text-white">{ph.display}</a>
                  ))}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 py-5">
                <dt className="eyebrow text-[0.62rem]">Email</dt>
                <dd><a href={`mailto:${CONTACT_EMAIL}`} className="link-line text-white">{CONTACT_EMAIL}</a></dd>
              </div>
              {SITE.instagram && (
                <div className="flex items-baseline justify-between gap-6 py-5">
                  <dt className="eyebrow text-[0.62rem]">Instagram</dt>
                  <dd><a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="link-line text-white">Seguici</a></dd>
                </div>
              )}
            </dl>
          </aside>

          <div className="lg:col-span-7">
            <h2 className="eyebrow mb-8">Scrivici un&apos;email</h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </PageChrome>
  );
}
