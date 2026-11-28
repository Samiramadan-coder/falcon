import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Suspense } from "react";
import NavLink from "./nav-link";
import HeaderShell from "./header-shell";
import { Menu, X } from "lucide-react";
import Logo from "@/components/reusable/logo";
import MobileNavLink from "./mobile-nav-link";
import LocaleSwitcher from "./locale-switcher";
import { Button } from "@/components/ui/button";
import { getLocale, getTranslations } from "next-intl/server";
import { getSiteConfig, visibleLinks } from "@/lib/site-config";
import type { Locale } from "@/i18n/routing";
import HeaderAccount, { SignInButton } from "./header-account";

const barClassName =
  "mx-auto flex h-[85px] w-full max-w-480 shrink-0 items-center justify-between gap-6 px-5 md:px-14";

const outlinePillClassName =
  "cursor-pointer rounded-full border-foreground/35 bg-transparent font-semibold hover:bg-white/20";

const desktopAccountClassName = cn(
  outlinePillClassName,
  "h-11 px-4.5 py-2.5 text-sm",
);

const mobileAccountClassName = cn(
  outlinePillClassName,
  "h-10 gap-2 px-4 text-sm",
);

export default async function Header() {
  const [t, locale, config] = await Promise.all([
    getTranslations("Header"),
    getLocale() as Promise<Locale>,
    getSiteConfig(),
  ]);

  const navLinks = visibleLinks(
    config,
    config?.navigation.header_links ?? [],
  ).map((link) => ({ href: link.href, label: link.label[locale] }));

  return (
    <HeaderShell>
      <div className={barClassName}>
        <div className="w-26.5 shrink-0">
          <Logo size={104} />
        </div>

        <nav aria-label={t("mainNav")} className="hidden xl:block">
          <ul className="flex items-center gap-7">
            {navLinks.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href} label={link.label} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden shrink-0 items-center gap-5 xl:flex">
          <LocaleSwitcher />

          <Suspense
            fallback={<SignInButton className={desktopAccountClassName} />}
          >
            <HeaderAccount className={desktopAccountClassName} />
          </Suspense>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label={t("openMenu")}
              className={cn(outlinePillClassName, "size-10 xl:hidden")}
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>

          <SheetContent
            side="top"
            showCloseButton={false}
            aria-describedby={undefined}
            className="gap-0 bg-card text-foreground data-[side=top]:h-dvh data-[side=top]:border-b-0 xl:hidden"
          >
            <SheetTitle className="sr-only">{t("mainNav")}</SheetTitle>

            <div className={barClassName}>
              <div className="w-20 shrink-0">
                <Logo size={80} />
              </div>

              <SheetClose asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={t("closeMenu")}
                  className={cn(outlinePillClassName, "size-10")}
                >
                  <X className="size-4.5" />
                </Button>
              </SheetClose>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5">
              <nav
                aria-label={t("mainNav")}
                className="mx-auto w-full max-w-120"
              >
                <ul>
                  {navLinks.map((link) => (
                    <li key={link.href} className="border-b border-border">
                      <SheetClose asChild>
                        <MobileNavLink href={link.href} label={link.label} />
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="mx-auto mt-auto flex w-full max-w-120 items-center justify-around py-8">
                <Suspense
                  fallback={
                    <SignInButton
                      showIcon
                      closesSheet
                      className={mobileAccountClassName}
                    />
                  }
                >
                  <HeaderAccount showIcon closesSheet className={""} />
                </Suspense>

                <LocaleSwitcher />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </HeaderShell>
  );
}
