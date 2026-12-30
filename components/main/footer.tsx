import SocialIcon from "./social-icon";
import { Link } from "@/i18n/navigation";
import Logo from "@/components/reusable/logo";
import type { Locale } from "@/i18n/routing";
import { getLocale, getTranslations } from "next-intl/server";
import {
  getContact,
  getOpeningHours,
  getSocialLinks,
} from "@/lib/contact";
import { getFeatures, getSiteConfig } from "@/lib/site-config";
import { legalSlugs } from "@/constants/legal";

const headingClassName =
  "mb-6 font-big-shoulders text-[26px] leading-none font-bold";

const linkClassName = "transition-colors hover:text-primary";

export default async function Footer() {
  const locale = (await getLocale()) as Locale;
  const [t, config, contact, hours, socialLinks, { onlyOn }] =
    await Promise.all([
      getTranslations(),
      getSiteConfig(),
      getContact(locale),
      getOpeningHours(),
      getSocialLinks(),
      getFeatures(),
    ]);

  const footer = config?.footer;
  // A column left with no links (every page in it switched off) goes too.
  const columns = (footer?.columns ?? [])
    .map((column) => ({
      title: column.title[locale],
      links: onlyOn(column.links),
    }))
    .filter((column) => column.links.length > 0);
  // Our legal pages while the dashboard config is down, so they stay
  // reachable; an empty list from the dashboard still means none.
  const legalLinks = footer
    ? onlyOn(footer.legal_links).map((link) => ({
        href: link.href,
        label: link.label[locale],
      }))
    : legalSlugs.map((slug) => ({
        href: `/legal/${slug}`,
        label: t(`Pages.More.items.${slug}.title`),
      }));

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-332 px-5 pt-16 pb-10 md:max-xl:px-14">
        <div
          // One track per column left, between the brand and the address.
          className="grid gap-12 sm:grid-cols-2 lg:grid-cols-(--footer-cols) lg:gap-8"
          style={
            {
              "--footer-cols": [
                "1.4fr",
                ...columns.map(() => "1fr"),
                "1.25fr",
              ].join(" "),
            } as React.CSSProperties
          }
        >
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
              <p>{contact.address ?? t("Footer.address")}</p>
              <p>
                {hours.map((row) => (
                  <span key={row.days} className="block">
                    {t("Footer.hoursRow", row)}
                  </span>
                ))}
              </p>
              <a href={contact.links.phone} dir="ltr" className={linkClassName}>
                {contact.phone}
              </a>
              <a href={contact.links.email} className={linkClassName}>
                {contact.email}
              </a>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-8 text-sm text-foreground-2 lg:flex-row lg:items-center lg:justify-between">
          <p>
            {footer?.copyright[locale] ??
              t("Footer.copyright", { year: new Date().getFullYear() })}
          </p>

          {legalLinks.length > 0 && (
            <nav aria-label={t("Footer.legal")}>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {legalLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClassName}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
