"use client";

import { cn } from "cn";
import type { NavLinkItem } from "./nav-link";
import { Link, usePathname } from "@/i18n/navigation";

type MobileNavLinkProps = NavLinkItem &
  Omit<React.ComponentProps<typeof Link>, "href">;

// Spreads `props` onto the Link so `<SheetClose asChild>` can attach its
// onClick (which closes the menu) and ref.
export default function MobileNavLink({
  href,
  label,
  className,
  ...props
}: MobileNavLinkProps) {
  const pathname = usePathname();

  const isActive =
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      {...props}
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "block py-3 font-big-shoulders text-[34px] leading-tight font-bold transition-colors hover:text-primary md:text-[44px]",
        isActive ? "text-primary" : "text-foreground",
        className,
      )}
    >
      {label}
    </Link>
  );
}
