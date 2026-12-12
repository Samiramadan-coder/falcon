import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import AnnouncementBar from "./announcement-bar";
import type { ActiveAnnouncement } from "@/lib/announcement";
import HeaderAccount, {
  HeaderButton,
  SignInButton,
  outlinePillClassName,
  type HeaderButtonSize,
  type SignInSlot,
} from "./header-account";

import { cn } from "@/lib/utils";
import { Suspense } from "react";
import NavLink from "./nav-link";
import HeaderShell from "./header-shell";
import { Menu, X } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import Logo from "@/components/reusable/logo";
import MobileNavLink from "./mobile-nav-link";
import LocaleSwitcher from "./locale-switcher";
import { Button } from "@/components/ui/button";
import { getLocale, getTranslations } from "next-intl/server";
import { getFeatures, getSiteConfig } from "@/lib/site-config";

const barClassName =
  "mx-auto flex h-[85px] w-full max-w-480 shrink-0 items-center justify-between gap-6 px-5 md:px-14";

export default async function Header({
  announcement,
}: {
  announcement: ActiveAnnouncement | null;
}) {
  const [t, locale, config, { onlyOn }] = await Promise.all([
    getTranslations("Header"),
    getLocale() as Promise<Locale>,
    getSiteConfig(),
    getFeatures(),
  ]);

  // Links whose feature, or whose page (routeFeatures), is switched off are
  // left out. Home always leads, unless the config already lists it.
  const configLinks = onlyOn(config?.navigation.header_links ?? []).map(
    (link) => ({ href: link.href, label: link.label[locale] }),
  );
  const navLinks = configLinks.some((link) => link.href === "/")
    ? configLinks
    : [{ href: "/", label: t("home") }, ...configLinks];

  // The dashboard's /sign-in button becomes the account slot (the avatar
  // once signed in); the rest render as they come.
  const buttons = onlyOn(config?.navigation.header_buttons ?? []);
  const signInButton = buttons.find((button) => button.href === "/sign-in");
  const signIn: SignInSlot = !config
    ? undefined
    : signInButton
      ? { label: signInButton.label[locale], style: signInButton.style }
      : null;
  const otherButtons = buttons.filter((button) => button !== signInButton);

  const renderButtons = (size: HeaderButtonSize, closesSheet?: boolean) => (
    <>
      {otherButtons.map((button) => (
        <HeaderButton
          key={button.href}
          href={button.href}
          label={button.label[locale]}
          style={button.style}
          size={size}
          closesSheet={closesSheet}
        />
      ))}
      <Suspense
        fallback={
          <SignInButton
            signIn={signIn}
            size={size}
            showIcon={closesSheet}
            closesSheet={closesSheet}
          />
        }
      >
        <HeaderAccount
          signIn={signIn}
          size={size}
          showIcon={closesSheet}
          closesSheet={closesSheet}
        />
      </Suspense>
    </>
  );

  return (
    <HeaderShell>
      {announcement && <AnnouncementBar announcement={announcement} />}
      <div className={barClassName}>
        <div className="w-26.5 shrink-0">
          <Logo size={104} />
        </div>

        {navLinks.length > 0 && (
          <nav aria-label={t("mainNav")} className="hidden xl:block">
            <ul className="flex items-center gap-7">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <NavLink href={link.href} label={link.label} />
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="hidden shrink-0 items-center gap-5 xl:flex">
          <LocaleSwitcher />
          {renderButtons("desktop")}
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
              {navLinks.length > 0 && (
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
              )}

              <div className="mx-auto mt-auto flex w-full max-w-120 flex-wrap items-center justify-around gap-3 py-8">
                {renderButtons("mobile", true)}
                <LocaleSwitcher />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </HeaderShell>
  );
}
