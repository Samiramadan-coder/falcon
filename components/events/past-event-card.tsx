import Image from "next/image";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { eventHref, type PastEvent } from "@/constants/events";
import { getFormatter, getTranslations } from "next-intl/server";

export default async function PastEventCard({ event }: { event: PastEvent }) {
  const t = await getTranslations();
  const format = await getFormatter();
  const soldOut = event.badge === "soldOut";

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative h-50">
        <Image
          src={event.image}
          alt=""
          fill
          sizes="(min-width: 1100px) 1060px, 100vw"
          placeholder="blur"
          className="object-cover opacity-75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-transparent from-40% to-background/90"
        />
        <span
          className={cn(
            "absolute inset-s-4 top-4 rounded-2xl border px-3 py-1.5 text-[14px]",
            soldOut
              ? "border-destructive/50 bg-destructive/18 text-destructive"
              : "border-foreground-2/40 bg-foreground-2/15 text-foreground-2",
          )}
        >
          {t(`Pages.Events.badges.${event.badge}`)}
        </span>
        <div className="absolute inset-x-4.5 bottom-4">
          <h3 className="font-big-shoulders text-[19px] font-extrabold">
            <Link href={eventHref(event.id)} className="hover:text-primary">
              {t(`Pages.Events.past.${event.key}.name`)}
            </Link>
          </h3>
          <p className="mt-1 text-[14px] text-primary">
            {format.dateTime(new Date(event.date), {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-5.5">
        <p className="text-[14px] font-light leading-relaxed text-foreground-2">
          {t(`Pages.Events.past.${event.key}.recap`)}
        </p>
        <ul className="flex gap-2">
          {event.gallery.map((photo) => (
            <li
              key={photo.src}
              className="relative size-18 shrink-0 overflow-hidden rounded-2xl"
            >
              <Image
                src={photo}
                alt=""
                fill
                sizes="72px"
                placeholder="blur"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
