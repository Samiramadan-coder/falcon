import { cn } from "cn";

export default function PageHeading({
  title,
  subtitle,
  description,
  subtitleClassName,
  titleClassName,
  descriptionClassName,
}: {
  title: string;
  subtitle: string;
  description: string;
  subtitleClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
}) {
  return (
    <div className="flex flex-col gap-5">
      <p
        className={cn("text-[15px] text-primary font-bold", subtitleClassName)}
      >
        {subtitle}
      </p>

      <h1
        className={cn(
          "font-big-shoulders text-balance text-[56px] font-extrabold leading-[0.9] md:text-[104px] rtl:leading-[1.15] rtl:md:text-[84px]",
          titleClassName,
        )}
      >
        {title}
      </h1>

      <p
        className={cn(
          "max-w-140 text-pretty text-[19px] leading-relaxed text-foreground-2",
          descriptionClassName,
        )}
      >
        {description}
      </p>
    </div>
  );
}
