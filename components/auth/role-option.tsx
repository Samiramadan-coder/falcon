import { Link } from "@/i18n/navigation";

export default function RoleOption({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-4 rounded-[20px] border border-border bg-background p-5 text-start transition-colors hover:border-primary/50 hover:bg-primary/5 focus-visible:border-primary focus-visible:outline-none"
    >
      <span
        aria-hidden="true"
        className="size-11 shrink-0 flex items-center justify-center rounded-[14px] border border-primary/30 bg-primary/10 text-primary [&_svg]:size-5.5"
      >
        {icon}
      </span>

      <span className="flex flex-col gap-1">
        <span className="font-big-shoulders text-[24px] font-extrabold leading-[1.1] rtl:leading-[1.3]">
          {title}
        </span>
        <span className="text-[15px] leading-normal text-foreground-2">
          {description}
        </span>
      </span>
    </Link>
  );
}
