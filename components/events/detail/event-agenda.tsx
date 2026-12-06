import type { ClubEvent } from "@/types/events";
import type { Locale } from "@/i18n/routing";
import { getFormatter, getLocale } from "next-intl/server";
import { TIME_24 } from "@/lib/time";

// "16:00" → "16:00" on the 24-hour clock (lib/time.ts). The agenda times are already
// local, so they're formatted as UTC to keep them as sent.
const toTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(Date.UTC(2000, 0, 1, hours, minutes));
};

// The day's schedule; renders nothing without an agenda.
export default async function EventAgenda({
  title,
  agenda,
}: {
  title: string;
  agenda: ClubEvent["agenda"];
}) {
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;

  if (agenda.length === 0) return null;

  return (
    <section>
      <h2 className="mb-3 mt-7 font-big-shoulders text-[17px] font-extrabold">
        {title}
      </h2>
      <ol className="flex flex-col gap-2.5">
        {agenda
          .toSorted((a, b) => a.time.localeCompare(b.time))
          .map((item) => (
            <li
              key={`${item.time}-${item.title.en}`}
              className="flex items-baseline gap-3.5 text-[14px]"
            >
              <time dateTime={item.time} className="min-w-19 text-primary">
                {format.dateTime(toTime(item.time), {
                  ...TIME_24,
                  timeZone: "UTC",
                })}
              </time>
              <span>{item.title[locale]}</span>
            </li>
          ))}
      </ol>
    </section>
  );
}
