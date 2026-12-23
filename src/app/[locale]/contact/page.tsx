import type { Metadata } from "next";
import { Suspense } from "react";
import { HERO_ART, HERO_TITLE, PageHero } from "@/components/site/hero";
import { OfficeBlock } from "@/components/site/office-block";
import { JsonLd } from "@/components/site/json-ld";
import { ContactForm } from "@/components/site/contact-form";
import { getOffices, getPageCopy, getPageImages, getPageSeo, getSettings } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { PageTags } from "@/components/site/page-tags";
import { param } from "@/lib/params";
import { officesSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";
import { CONTACT_TOPICS, type ContactTopic } from "@/lib/validations/contact";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const seo = await getPageSeo(locale, "contact");
  return buildMetadata({
    locale,
    path: ROUTES.contact,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    image: seo.image,
  });
}

/** XD (design px): first rule 433px below the nav · map-to-next-title gaps · form band 283px below the last map */
const OFFICE_GAPS = [74, 79];
const PHONE_TOPS = [197, 199, 192];

/** Reads ?topic= so links like "Contact HR" preselect the right topic. */
async function ContactFormWithTopic({ searchParams }: { searchParams: PageProps<"/[locale]/contact">["searchParams"] }) {
  const topic = param(await searchParams, "topic", 20);
  const defaultTopic = CONTACT_TOPICS.includes(topic as ContactTopic) ? (topic as ContactTopic) : undefined;
  return <ContactForm key={defaultTopic ?? "none"} defaultTopic={defaultTopic} page="contact" />;
}

export default async function ContactPage({ searchParams }: PageProps<"/[locale]/contact">) {
  const locale = await getCurrentLocale();
  const [copy, images, offices, settings] = await Promise.all([getPageCopy(locale), getPageImages(locale), getOffices(locale), getSettings()]);

  return (
    <>
      <PageTags page="contact" />
      {offices.length ? <JsonLd nodes={[officesSchema(settings, offices)]} /> : null}
      <PageHero image={images["contact.heroImage"]} title={copy.contact.heroTitle} layout={HERO_TITLE.contact} art={HERO_ART.contact} />
      <main id="content">
        <div className="py-20 lg:pt-d-388 lg:pb-d-283">
          {offices.map((office, i) => (
            <OfficeBlock
              key={office.id}
              office={office}
              locale={locale}
              gap={i === 0 ? 0 : (OFFICE_GAPS[i - 1] ?? 76)}
              mapGap={i === 0 ? 83 : 43}
              phoneTop={PHONE_TOPS[i]}
            />
          ))}
        </div>
        <Suspense fallback={<ContactForm page="contact" />}>
          <ContactFormWithTopic searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
