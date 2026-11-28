import { CircleCheck } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import type { Translated } from "@/types/fleet";
import { getLocale, getTranslations } from "next-intl/server";
import AircraftSection from "./aircraft-section";

export default async function AircraftHighlights({
  highlights,
}: {
  highlights: Translated[];
}) {
  if (highlights.length === 0) return null;

  const t = await getTranslations("Pages.Fleet.detail");
  const locale = (await getLocale()) as Locale;

  return (
    <AircraftSection title={t("highlights")}>
      <ul className="flex flex-col gap-2.5">
        {highlights.map((highlight) => (
          <li key={highlight.en} className="flex items-start gap-3">
            <CircleCheck
              className="mt-1 size-5 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="text-[16px] leading-relaxed">
              {highlight[locale]}
            </span>
          </li>
        ))}
      </ul>
    </AircraftSection>
  );
}
