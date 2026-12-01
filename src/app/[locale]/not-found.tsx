import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/site/hero";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <>
      <PageHero image="hero/holding" title="404" />
      <main id="content" className="container-site py-24 text-center lg:py-32">
        <h1 className="text-40 lg:text-54">{t("title")}</h1>
        <p className="mx-auto mt-5 max-w-md text-18">{t("body")}</p>
        <Link
          href="/"
          className="mt-10 inline-block bg-primary px-10 py-3 text-18 font-bold text-white transition-colors hover:bg-teal-dark"
        >
          {t("home")}
        </Link>
      </main>
    </>
  );
}
