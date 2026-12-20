import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// Fills its (relative) parent where an API or dashboard photo is still
// missing. Turn `icon` off behind text, where it would get in the way.
export default function ImagePlaceholder({
  icon = true,
  className,
}: {
  icon?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 flex items-center justify-center bg-foreground/5 text-foreground-2/30",
        className,
      )}
    >
      {icon && <ImageIcon className="size-14" strokeWidth={1} />}
    </div>
  );
}
