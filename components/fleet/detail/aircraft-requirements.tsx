import { ShieldCheck } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import type { Translated } from "@/types/fleet";
import { getLocale, getTranslations } from "next-intl/server";
import DetailSection from "@/components/reusable/detail/detail-section";

// What a pilot needs to fly the aircraft themselves.
export default async function AircraftRequirements({
  requirements,
}: {
  requirements: Translated[];
}) {
  if (requirements.length === 0) return null;

  const t = await getTranslations("Pages.Fleet.detail");
  const locale = (await getLocale()) as Locale;

  return (
    <DetailSection title={t("selfFlyRequirements")}>
      <ul className="overflow-hidden rounded-[20px] border border-border bg-card">
        {requirements.map((requirement) => (
          <li
            key={requirement.en}
            className="flex items-start gap-3 border-b border-border px-5 py-4 last:border-b-0"
          >
            <ShieldCheck
              className="mt-0.5 size-5 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="text-[15px] leading-relaxed">
              {requirement[locale]}
            </span>
          </li>
        ))}
      </ul>
    </DetailSection>
  );
}
