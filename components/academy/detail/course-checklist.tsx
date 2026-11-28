import { Check, Star } from "lucide-react";
import { cn } from "@/lib/utils";

// A list with a dune check (or a filled star, for perks) before each item.
export default function CourseChecklist({
  items,
  icon = "check",
  className,
}: {
  items: string[];
  icon?: "check" | "star";
  className?: string;
}) {
  const Icon = icon === "star" ? Star : Check;

  return (
    <ul className={cn("flex flex-col gap-2.5", className)}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <Icon
            className={cn(
              "mt-0.5 size-4 shrink-0 text-primary",
              icon === "star" && "fill-primary stroke-none",
            )}
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className="text-[14px] font-light leading-normal text-foreground">
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}
