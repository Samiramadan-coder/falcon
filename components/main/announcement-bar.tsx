import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import type { ActiveAnnouncement } from "@/lib/announcement";
import AnnouncementDismiss from "./announcement-dismiss";
import { ANNOUNCEMENT_STORAGE_KEY } from "@/constants/layout";

const toneClassNames: Record<string, string> = {
  info: "bg-primary text-primary-foreground",
  success: "bg-success text-ink",
  warning: "bg-ember text-foreground",
  danger: "bg-danger text-ink",
};

// Runs while the HTML is parsed, before the bar paints, so a bar the visitor
// already dismissed never flashes. globals.css hides it (and drops the
// space it takes) once <html> has data-announcement-dismissed.
const hideIfDismissed = (id: string) =>
  `try{if(localStorage.getItem(${JSON.stringify(ANNOUNCEMENT_STORAGE_KEY)})===${JSON.stringify(id)})document.documentElement.setAttribute("data-announcement-dismissed","")}catch(e){}`;

// The dashboard's announcement, as a one-line bar at the top of the header.
// The main layout reserves its height (see .has-announcement).
export default async function AnnouncementBar({
  announcement,
}: {
  announcement: ActiveAnnouncement;
}) {
  const t = await getTranslations("Announcement");
  const { id, text, href, linkLabel, tone, dismissible } = announcement;
  const external = href ? /^https?:\/\//.test(href) : false;

  const content = (
    <>
      <span className="truncate">{text}</span>
      {href && (
        <span className="inline-flex shrink-0 items-center gap-0.5 font-bold underline underline-offset-4">
          {linkLabel ?? t("learnMore")}
          {external && <ArrowUpRight className="size-3.5" aria-hidden />}
        </span>
      )}
    </>
  );
  const contentClassName =
    "flex min-w-0 items-center justify-center gap-2 text-sm font-medium";

  return (
    <>
      {dismissible && (
        <script dangerouslySetInnerHTML={{ __html: hideIfDismissed(id) }} />
      )}
      <div
        data-announcement
        role="region"
        aria-label={t("label")}
        className={cn(
          "flex h-10 items-center gap-2 px-5 md:px-14",
          toneClassNames[tone] ?? toneClassNames.info,
        )}
      >
        {/* Balances the close button so the text stays centred. */}
        {dismissible && <span className="size-7 shrink-0" aria-hidden />}

        <div className="flex min-w-0 flex-1 justify-center">
          {!href ? (
            <p className={contentClassName}>{content}</p>
          ) : external ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={contentClassName}
            >
              {content}
            </a>
          ) : (
            <Link href={href} className={contentClassName}>
              {content}
            </Link>
          )}
        </div>

        {dismissible && <AnnouncementDismiss id={id} />}
      </div>
    </>
  );
}
