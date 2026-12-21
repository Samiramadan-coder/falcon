"use client";

import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { callbackQuery, matchesRoute } from "@/lib/auth-routes";

const tabs = [
  { href: "/sign-in", labelKey: "signIn" },
  { href: "/sign-up", labelKey: "register" },
] as const;

// Tabs keep `?callbackUrl=` so it survives switching between the two.
export default function SignInSignUpSwitcher({
  callbackUrl,
}: {
  callbackUrl?: string;
}) {
  const t = useTranslations("Auth.Switcher");
  const pathname = usePathname();

  return (
    <nav className="grid h-13.5 grid-cols-2 gap-1 rounded-full border border-border bg-background p-1">
      {tabs.map((tab) => {
        // "/sign-in/code" counts as signing in too.
        const isActive = matchesRoute(pathname, tab.href);

        return (
          <Link
            key={tab.href}
            href={{ pathname: tab.href, query: callbackQuery(callbackUrl) }}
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
