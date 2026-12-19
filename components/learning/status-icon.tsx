import { CheckCircle2, Circle, Lock, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// open / locked / completed, as lessons and modules carry it.
export default function StatusIcon({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const props = {
    className: cn("size-5 shrink-0", className),
    "aria-hidden": true as const,
  };
  if (status === "completed" || status === "passed") {
    return <CheckCircle2 {...props} className={cn(props.className, "text-emerald-400")} />;
  }
  if (status === "locked") {
    return <Lock {...props} className={cn(props.className, "text-foreground-2")} />;
  }
  if (status === "open" || status === "in_progress") {
    return <PlayCircle {...props} className={cn(props.className, "text-primary")} />;
  }
  return <Circle {...props} className={cn(props.className, "text-foreground-2")} />;
}
