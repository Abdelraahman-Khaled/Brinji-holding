import { Phone, Search } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/lib/site";
import { getSettings } from "@/lib/data";
import { LanguageSwitcher } from "./language-switcher";

/** Phone / language / search icons in the top corner of every hero. */
export async function UtilityBar() {
  const t = await getTranslations("utility");
  const { phone } = await getSettings();
  return (
    <div className="absolute inset-x-0 top-0 z-20">
      <div className="container-site flex justify-end pt-6 md:pt-10">
        <ul className="flex items-center gap-5 text-white/90">
          <li>
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              aria-label={t("call")}
              title={t("call")}
              className="-m-2.5 inline-flex p-2.5 transition-colors hover:text-primary"
            >
              <Phone className="size-5" strokeWidth={1.5} />
            </a>
          </li>
          <li>
            <LanguageSwitcher />
          </li>
          <li>
            <Link
              href={ROUTES.search}
              aria-label={t("search")}
              title={t("search")}
              className="-m-2.5 inline-flex p-2.5 transition-colors hover:text-primary"
            >
              <Search className="size-5" strokeWidth={1.5} />
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
