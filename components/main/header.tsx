import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import NavLink from "./nav-link";
import { Link } from "@/i18n/navigation";
import { Menu, User, X } from "lucide-react";
import Logo from "@/components/reusable/logo";
import { navLinks } from "@/constants/layout";
import MobileNavLink from "./mobile-nav-link";
import LocaleSwitcher from "./locale-switcher";
import { Button } from "@/components/ui/button";
import { getTranslations } from "next-intl/server";

const barClassName =
  "mx-auto flex h-19 w-full max-w-480 shrink-0 items-center justify-between gap-6 px-5 lg:px-10 2xl:px-11";

const outlinePillClassName =
  "cursor-pointer rounded-full border-foreground/25 bg-transparent font-semibold hover:border-primary hover:bg-transparent hover:text-primary";

export default async function Header() {
  const t = await getTranslations("Header");

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-background">
      <div className={barClassName}>
        <div className="w-26 shrink-0">
          <Logo size={104} />
        </div>

        <nav aria-label={t("mainNav")} className="hidden xl:block">
          <ul className="flex items-center gap-7">
            {navLinks.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href} labelKey={link.labelKey} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden shrink-0 items-center gap-5 xl:flex">
          <LocaleSwitcher />

          <Button
            asChild
            variant="outline"
            className={cn(outlinePillClassName, "h-11 px-5 text-[15px]")}
          >
            <Link href="/sign-in">{t("signIn")}</Link>
          </Button>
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
                        <MobileNavLink
                          href={link.href}
                          labelKey={link.labelKey}
                        />
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="mx-auto mt-auto flex w-full max-w-120 items-center justify-around py-8">
                <SheetClose asChild>
                  <Button
                    asChild
                    variant="outline"
                    className={cn(
                      outlinePillClassName,
                      "h-10 gap-2 px-4 text-sm",
                    )}
                  >
                    <Link href="/sign-in">
                      <User className="size-4" />
                      {t("signIn")}
                    </Link>
                  </Button>
                </SheetClose>

                <LocaleSwitcher />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
