import { cn } from "cn";
import * as motion from "motion/react-client";
import { rise } from "@/lib/motion";

export default function PageHeading({
  title,
  subtitle,
  description,
  subtitleClassName,
  titleClassName,
  descriptionClassName,
  animated = false,
}: {
  title: string;
  subtitle?: string;
  description?: string;
  subtitleClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
  // Staggers the three lines in on page load.
  animated?: boolean;
}) {
  const entrance = (delay: number) => (animated ? rise(delay) : {});

  return (
    <div className="flex flex-col gap-5">
      {subtitle && (
        <motion.p
          {...entrance(0)}
          className={cn(
            "text-[15px] text-primary font-semibold",
            subtitleClassName,
          )}
        >
          {subtitle}
        </motion.p>
      )}

      <motion.h1
        {...entrance(0.12)}
        className={cn(
          "font-big-shoulders text-balance text-[44px] font-extrabold leading-[0.98] text-hz-sand md:text-[64px] rtl:leading-[1.2]",
          titleClassName,
        )}
      >
        {title}
      </motion.h1>

      {description && (
        <motion.p
          {...entrance(0.26)}
          className={cn(
            "max-w-140 text-pretty text-[17px] leading-relaxed text-foreground-2",
            descriptionClassName,
          )}
        >
          {description}
        </motion.p>
      )}
    </div>
  );
}
