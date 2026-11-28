import SocialIcon from "./social-icon";
import { Link } from "@/i18n/navigation";
import Logo from "@/components/reusable/logo";
import type { Locale } from "@/i18n/routing";
import { socialLinks } from "@/constants/layout";
import { getLocale, getTranslations } from "next-intl/server";
import { getSiteConfig, visibleLinks } from "@/lib/site-config";

const headingClassName =
  "mb-6 font-big-shoulders text-[26px] leading-none font-bold";

const linkClassName = "transition-colors hover:text-primary";

export default async function Footer() {
  const [t, locale, config] = await Promise.all([
    getTranslations(),
    getLocale() as Promise<Locale>,
    getSiteConfig(),
  ]);

  const footer = config?.footer;
  const contact = config?.contact;
  const columns = (footer?.columns ?? [])
    .map((column) => ({
      title: column.title[locale],
      links: visibleLinks(config, column.links),
    }))
    .filter((column) => column.links.length > 0);
  const legalLinks = visibleLinks(config, footer?.legal_links ?? []);

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-332 px-5 pt-16 pb-10">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.25fr] lg:gap-8">
          <div>
            <div className="w-37">
              <Logo size={148} />
            </div>

            <p className="mt-6 max-w-80 text-[15px] leading-relaxed">
              {footer?.tagline[locale] ?? t("Footer.description")}
            </p>

            <ul className="mt-6 flex flex-wrap gap-2.5">
              {socialLinks.map((social) => (
                <li key={social.platform}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-10 items-center justify-center rounded-full border border-foreground/25 transition-colors hover:border-primary hover:text-primary"
                  >
                    <SocialIcon platform={social.platform} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className={headingClassName}>{column.title}</h2>
              <ul className="flex flex-col gap-4 text-[15px]">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClassName}>
                      {link.label[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className={headingClassName}>{t("Footer.visit")}</h2>
            <address className="flex flex-col items-start gap-4 text-[15px] not-italic">
              <p>{contact?.address[locale] ?? t("Footer.address")}</p>
              <p>{contact?.hours[locale] ?? t("Footer.hours")}</p>
              {contact?.phone && (
                <a
                  href={`tel:${contact.phone}`}
                  dir="ltr"
                  className={linkClassName}
                >
                  {contact.phone}
                </a>
              )}
              {contact?.email && (
                <a href={`mailto:${contact.email}`} className={linkClassName}>
                  {contact.email}
                </a>
              )}
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-8 text-sm text-foreground-2 lg:flex-row lg:items-center lg:justify-between">
          <p>
            {footer?.copyright[locale] ??
              t("Footer.copyright", { year: new Date().getFullYear() })}
          </p>

          <nav aria-label={t("Footer.legal")}>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClassName}>
                    {link.label[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
