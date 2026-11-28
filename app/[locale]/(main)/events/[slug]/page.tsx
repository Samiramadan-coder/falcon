import type { Metadata } from "next";
import { getEvent } from "@/lib/events";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getEventStatus } from "@/lib/event-status";
import { EVENT_TIME_ZONE } from "@/constants/events";
import Container from "@/components/reusable/container";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import EventAgenda from "@/components/events/detail/event-agenda";
import EventGallery from "@/components/events/detail/event-gallery";
import EventJoinCard from "@/components/events/detail/event-join-card";
import {
  ArrowLeft,
  CalendarDays,
  CircleCheck,
  Clock,
  MapPin,
} from "lucide-react";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const event = await getEvent(slug);

  return {
    title: event.name[locale],
    description: event.description[locale],
  };
}

const headingClassName =
  "mb-3 mt-7 font-big-shoulders text-[17px] font-extrabold";

export default async function EventPage({
  params,
}: PageProps<"/[locale]/events/[slug]">) {
  const { slug } = await params;
  const t = await getTranslations("Pages.Events");
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;
  const event = await getEvent(slug);

  const starts = new Date(event.starts_at);
  const ends = new Date(event.ends_at);
  const images = event.images.toSorted((a, b) => a.sort_order - b.sort_order);
  const included = event.included.map((item) => item[locale]).filter(Boolean);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location.en)}`;

  return (
    <Container className="max-w-275 mt-21.25 pb-[clamp(72px,9vw,120px)] pt-[clamp(48px,8vw,72px)]">
      <Link
        href="/events"
        className="mb-5 inline-flex items-center gap-1.5 text-[14px] text-foreground-2 hover:text-foreground"
      >
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        {t("detail.backToEvents")}
      </Link>

      <div className="flex flex-wrap items-start gap-8">
        <div className="min-w-0 flex-[1_1_560px]">
          <EventGallery images={images} alt={event.name[locale]} />

          <h1 className="mb-2.5 mt-6.5 font-big-shoulders text-[clamp(40px,8vw,56px)] font-extrabold leading-[1.05] rtl:leading-[1.3]">
            {event.name[locale]}
          </h1>
          <div className="mb-4.5 flex flex-wrap gap-4.5 text-[14px] text-foreground-2">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {format.dateTime(starts, {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: EVENT_TIME_ZONE,
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              {format.dateTimeRange(starts, ends, {
                hour: "numeric",
                minute: "2-digit",
                timeZone: EVENT_TIME_ZONE,
              })}
            </span>
          </div>
          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-5.5 inline-flex items-center gap-1.5 text-[14px] text-primary underline"
          >
            <MapPin className="size-3.5" aria-hidden="true" />
            {event.location[locale]}
          </a>
          <p className="text-[15px] font-light leading-[1.7] text-foreground-2">
            {event.description[locale]}
          </p>

          <EventAgenda title={t("detail.agenda")} agenda={event.agenda} />

          {included.length > 0 && (
            <section>
              <h2 className={headingClassName}>{t("detail.included")}</h2>
              <ul className="flex flex-col gap-2">
                {included.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-[14px] text-foreground-2"
                  >
                    <CircleCheck
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {event.audience[locale] && (
            <section>
              <h2 className={headingClassName}>{t("detail.audience")}</h2>
              <p className="text-[14px] text-foreground-2">
                {event.audience[locale]}
              </p>
            </section>
          )}
        </div>

        {/* Beside the details when both fit, under them otherwise. */}
        <div className="sticky top-26.25 w-full flex-none sm:w-80">
          <EventJoinCard event={event} status={getEventStatus(event)} />
        </div>
      </div>
    </Container>
  );
}
