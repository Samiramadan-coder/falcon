import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/api/sessions";

// The sign-up banner under the grid, for visitors only.
export default async function GalleryCta() {
  if (await getCurrentUser()) return null;

  const t = await getTranslations("Pages.Gallery.cta");

  return (
    <div className="mt-14 flex flex-wrap items-center justify-between gap-4.5 rounded-2xl border border-border bg-card px-6 py-5.5">
      <p className="text-[14px] font-light leading-normal text-hz-sand">
        {t("text")}
      </p>
      <Link
        href="/sign-up"
        className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-2xl bg-primary px-7 py-3.5 text-[14px] font-semibold text-primary-foreground transition-[filter] hover:brightness-110"
      >
        {t("action")}
      </Link>
    </div>
  );
}
