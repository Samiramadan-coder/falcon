import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// The quiet text link back to /fleet, used under the booking card and on the
// aircraft error and not-found pages.
export default function BackToFleet({ className }: { className?: string }) {
  const t = useTranslations("Pages.Fleet.detail");

  return (
    <Link
      href="/fleet"
      className={cn(
        "flex items-center justify-center gap-1.5 text-[15px] text-foreground-2 underline-offset-4 hover:text-foreground hover:underline",
        className,
      )}
    >
      <ArrowLeft
        className="size-4 rtl:-scale-x-100"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      {t("backToFleet")}
    </Link>
  );
}
