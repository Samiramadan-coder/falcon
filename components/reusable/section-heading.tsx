import { cn } from "cn";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";

// Large display heading with an optional description beside it on desktop.
// Fades in on scroll, just ahead of the content below it.
export default function SectionHeading({
  title,
  description,
  className,
}: {
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <motion.div
      {...fadeUp()}
      className={cn(
        "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12",
        className,
      )}
    >
      <h2 className="min-w-0 whitespace-pre-line text-balance font-big-shoulders text-[52px] font-extrabold leading-[0.9] md:text-[72px] xl:text-[96px] rtl:leading-[1.15] rtl:md:text-[64px] rtl:xl:text-[80px]">
        {title}
      </h2>

      {description && (
        <p className="w-full min-w-0 max-w-130 text-pretty text-[19px] leading-relaxed text-foreground-2">
          {description}
        </p>
      )}
    </motion.div>
  );
}
