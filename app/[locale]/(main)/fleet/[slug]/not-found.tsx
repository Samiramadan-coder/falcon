import { Plane } from "lucide-react";
import { useTranslations } from "next-intl";
import PillLink from "@/components/reusable/pill-link";

// Shown when the API has no aircraft for the slug.
export default function NotFound() {
  const t = useTranslations("Pages.Fleet.notFound");

  return (
    <div className="mx-auto mt-21.25 flex max-w-md flex-col items-center gap-4 px-5 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
        <Plane className="size-7" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h1 className="font-big-shoulders text-[clamp(26px,5vw,32px)] font-extrabold">
        {t("title")}
      </h1>
      <p className="text-foreground-2">{t("description")}</p>
      <PillLink href="/fleet" className="mt-2">
        {t("browse")}
      </PillLink>
    </div>
  );
}
