"use client";

import { cn } from "@/lib/utils";
import { Link, usePathname } from "@/i18n/navigation";

const tabs = [
  { href: "/sign-in", label: "Sign In" },
  { href: "/sign-up", label: "Register" },
] as const;

export default function SignInSignUpSwitcher() {
  const pathname = usePathname();

  return (
    <nav className="h-13.5 grid grid-cols-2 gap-1 rounded-full border border-border bg-background p-1">
      {tabs.map((tab) => {
        const isActive = pathname === tab.href;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              " rounded-full px-4 py-2.5 text-center text-[15px] font-semibold transition-colors",
              isActive
                ? "bg-primary text-background"
                : "text-foreground hover:text-primary",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
