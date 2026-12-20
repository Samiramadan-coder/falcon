import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";

// The quiet text link back to a list page, used under the booking card and
// on the detail error and not-found pages.
export default function BackLink({
  href,
  label,
  className,
  onClick,
}: {
  href: string;
  label: string;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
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
      {label}
    </Link>
  );
}
