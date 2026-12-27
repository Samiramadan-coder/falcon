import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { formatDate, formatDateTime } from "@/lib/time";
import SectionCard from "@/components/business/section-card";
import type { PortalActivity } from "@/types/portal";

// The events the site words; anything newer from the API is left out.
const types = [
  "sent",
  "resent",
  "booked",
  "credited",
  "flown",
  "cancelled",
  "no_show",
  "reinstated",
] as const;

// The last things that happened to the company's vouchers.
export default async function RecentActivity({
  activity,
}: {
  activity: PortalActivity[];
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.ForBusiness.portal.overview.activity"),
    getFormatter(),
    getLocale(),
  ]);
  const events = activity.flatMap((event) => {
    const type = types.find((item) => item === event.type);
    return type ? [{ ...event, type }] : [];
  });

  return (
    <SectionCard id="portal-activity" title={t("title")}>
      {events.length ? (
        <ul className="divide-y divide-border">
          {events.map(
            (
              { type, at, code, recipient, product, flight, outcome },
              index,
            ) => (
              <li
                // Two can share a code, type and second.
                key={index}
                className="flex flex-col gap-0.5 py-3.5 first:pt-0 last:pb-0"
              >
                {/* <bdi>: a name in the other language must not reorder it. */}
                <p className="text-[15px] font-semibold">
                  {t.rich(`types.${type}`, {
                    who: () => <bdi>{recipient || t("someone")}</bdi>,
                    what: () => (
                      <bdi>{(flight?.name ?? product.name)[locale]}</bdi>
                    ),
                    when: () => (
                      <bdi>{flight && formatDate(format, flight.starts_at)}</bdi>
                    ),
                  })}
                </p>
                {outcome && (
                  <p className="text-[13px] text-foreground-2">
                    {t(`outcomes.${outcome}`)}
                  </p>
                )}
                <p className="text-[13px] text-foreground-2">
                  <bdi>{formatDateTime(format, at)}</bdi>
                  {" · "}
                  <bdi dir="ltr" className="font-mono">
                    {code}
                  </bdi>
                </p>
              </li>
            ),
          )}
        </ul>
      ) : (
        <p className="text-[14px] text-foreground-2">{t("empty")}</p>
      )}
    </SectionCard>
  );
}
