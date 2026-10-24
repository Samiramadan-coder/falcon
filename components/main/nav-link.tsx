"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import type { NavLinkItem } from "@/constants/layout";
import { Link, usePathname } from "@/i18n/navigation";

export default function NavLink({ href, labelKey }: NavLinkItem) {
  const t = useTranslations("Header");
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
      {t(labelKey)}
    </Link>
  );
}
