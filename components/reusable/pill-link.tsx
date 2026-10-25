import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";

const pillLinkVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3.25 text-[15px] font-bold transition-[filter,background-color] duration-200",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:brightness-110",
        ghost: "border border-foreground/35 hover:bg-foreground/10",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

type PillLinkProps = VariantProps<typeof pillLinkVariants> & {
  href: string;
  children: React.ReactNode;
  className?: string;
  // Opens outside the app (WhatsApp, mailto) in a plain <a> instead of the
  // locale-aware Link.
  external?: boolean;
};

export default function PillLink({
  href,
  children,
  className,
  variant,
  external = false,
}: PillLinkProps) {
  const classes = cn(pillLinkVariants({ variant }), className);

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
