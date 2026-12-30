import { cn } from "@/lib/utils";
import { rise } from "@/lib/motion";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import * as motion from "motion/react-client";
import { Badge } from "@/components/ui/badge";
import { GalleryDots, GalleryHeroImage } from "./detail-gallery";

// The full-width photo with a back button, a status and a category badge,
// and the title. Render it inside <DetailGallery>.
export default function DetailHero({
  title,
  back,
  status,
  category,
}: {
  title: string;
  back: { href: string; label: string };
  // A positive status gets the green badge, e.g. "Available".
  status: { label: string; positive: boolean };
  // Left out when there is no badge to show.
  category?: string;
}) {
  return (
    <div className="relative h-105">
      <GalleryHeroImage alt={title} />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-transparent to-background"
      />

      <Link
        href={back.href}
        aria-label={back.label}
        className="absolute inset-s-5 top-5 md:max-xl:inset-s-14 flex size-11 items-center justify-center rounded-full border border-border bg-background/60 backdrop-blur-sm transition-colors hover:border-foreground/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <ArrowLeft
          className="size-5 rtl:-scale-x-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </Link>

      <motion.div
        {...rise(0.1)}
        className="absolute inset-x-5 bottom-7 mx-auto max-w-340 sm:inset-x-8 md:max-xl:inset-x-14"
      >
        <GalleryDots />
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <Badge
            variant="outline"
            className={cn(
              "h-auto gap-1.5 px-3 py-1.5 text-[13px] font-semibold",
              status.positive
                ? "border-success/40 bg-success/15 text-success"
                : "border-border bg-background/70 text-foreground-2",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                status.positive ? "bg-success" : "bg-foreground-2",
              )}
            />
            {status.label}
          </Badge>
          {category && (
            <Badge
              variant="outline"
              className="h-auto border-primary/40 bg-primary/15 px-3.5 py-1.5 text-[13px] font-semibold text-primary"
            >
              {category}
            </Badge>
          )}
        </div>
        <h1 className="font-big-shoulders text-balance text-[44px] font-extrabold leading-[0.98] text-hz-sand md:text-[64px] rtl:leading-[1.2]">
          {title}
        </h1>
      </motion.div>
    </div>
  );
}
