"use client";

import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const tabs = [
  { href: "/sign-in", labelKey: "signIn" },
  { href: "/sign-up", labelKey: "register" },
] as const;

export default function SignInSignUpSwitcher() {
  const t = useTranslations("Auth.Switcher");
  const pathname = usePathname();

  return (
    <nav className="grid h-13.5 grid-cols-2 gap-1 rounded-full border border-border bg-background p-1">
      {tabs.map((tab) => {
        const isActive = pathname === tab.href;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center justify-center rounded-full px-4 text-[15px] font-semibold transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:text-primary",
            )}
          >
            {t(tab.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
