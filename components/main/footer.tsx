import SocialIcon from "./social-icon";
import { Link } from "@/i18n/navigation";
import Logo from "@/components/reusable/logo";
import { getTranslations } from "next-intl/server";
import { contactInfo, footerLinks, socialLinks } from "@/constants/layout";

// With cacheComponents on, `new Date()` must run inside a cache scope or the
// prerender fails.
async function getCurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

const headingClassName =
  "mb-6 font-big-shoulders text-[26px] leading-none font-bold";

const linkClassName = "transition-colors hover:text-primary";

export default async function Footer() {
  const t = await getTranslations();
  const year = await getCurrentYear();

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-332 px-5 pt-16 pb-10">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.25fr] lg:gap-8">
          <div>
            <div className="w-37">
              <Logo size={148} />
            </div>

            <p className="mt-6 max-w-80 text-[15px] leading-relaxed">
              {t("Footer.description")}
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

          <nav aria-label={t("Footer.explore")}>
            <h2 className={headingClassName}>{t("Footer.explore")}</h2>
            <ul className="flex flex-col gap-4 text-[15px]">
              {footerLinks.explore.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClassName}>
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("Footer.more")}>
            <h2 className={headingClassName}>{t("Footer.more")}</h2>
            <ul className="flex flex-col gap-4 text-[15px]">
              {footerLinks.more.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClassName}>
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={headingClassName}>{t("Footer.visit")}</h2>
            <address className="flex flex-col items-start gap-4 text-[15px] not-italic">
              <p>{t("Footer.address")}</p>
              <p>{t("Footer.hours")}</p>
              <a
                href={`tel:${contactInfo.phone.replaceAll(" ", "")}`}
                dir="ltr"
                className={linkClassName}
              >
                {contactInfo.phone}
              </a>
              <a href={`mailto:${contactInfo.email}`} className={linkClassName}>
                {contactInfo.email}
              </a>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-8 text-sm text-foreground-2 lg:flex-row lg:items-center lg:justify-between">
          <p>{t("Footer.copyright", { year })}</p>

          <nav aria-label={t("Footer.legal")}>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClassName}>
                    {t(link.labelKey)}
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
