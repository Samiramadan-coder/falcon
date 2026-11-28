"use client";

import { cn } from "cn";
import { Link, usePathname } from "@/i18n/navigation";

export type NavLinkItem = { href: string; label: string };

export default function NavLink({ href, label }: NavLinkItem) {
  const pathname = usePathname();

  const isActive =
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "text-[15px] font-medium whitespace-nowrap transition-colors hover:text-primary",
        isActive ? "text-primary" : "text-foreground",
      )}
    >
      {label}
    </Link>
  );
}
