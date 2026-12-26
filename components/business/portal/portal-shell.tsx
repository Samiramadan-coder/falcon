import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { getPortalOverview } from "@/lib/portal";
import { getFeatures } from "@/lib/site-config";
import { businessRoutes } from "@/constants/business";
import { buttonVariants } from "@/components/ui/button";
import Container from "@/components/reusable/container";
import { AccountEmpty } from "@/components/reusable/account-list";

export const portalPageClassName =
  "max-w-300 mt-21.25 px-5 py-10 md:px-14 md:py-15";

const tabs = [
  { key: "overview", href: businessRoutes.portal },
  { key: "vouchers", href: businessRoutes.vouchers },
  { key: "send", href: businessRoutes.send },
  { key: "orders", href: businessRoutes.orders },
  { key: "invoices", href: businessRoutes.invoices },
  { key: "company", href: businessRoutes.company },
] as const;

const buyClassName = cn(
  buttonVariants(),
  "h-12 w-fit rounded-full px-6 text-[15px] font-bold",
);

// The company's name and the portal's tabs around each page. Without a
// company there is nothing to show yet: the first order creates it.
export default async function PortalShell({
  tab,
  children,
}: {
  tab: (typeof tabs)[number]["key"];
  children: React.ReactNode;
}) {
  const [t, { isHrefOn }, overview] = await Promise.all([
    getTranslations("Pages.ForBusiness.portal"),
    getFeatures(),
    getPortalOverview(),
  ]);

  if (!overview) {
    return (
      <Container className={portalPageClassName}>
        <h1 className="mb-8 font-big-shoulders text-[44px] font-extrabold leading-tight">
          {t("title")}
        </h1>
        <AccountEmpty
          action={
            isHrefOn("/business") && (
              <Link href="/business" className={buyClassName}>
                {t("browse")}
              </Link>
            )
          }
        >
          {t("noCompany")}
        </AccountEmpty>
      </Container>
    );
  }

  const { company } = overview;

  return (
    <Container className={portalPageClassName}>
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-[15px] font-semibold text-primary">{t("title")}</p>
          <h1 className="font-big-shoulders text-[40px] font-extrabold leading-tight wrap-break-word md:text-[52px] rtl:leading-[1.3]">
            {company.name}
          </h1>
          {company.trn && (
            <p className="text-[14px] text-foreground-2">
              {t("trn")} <bdi dir="ltr">{company.trn}</bdi>
            </p>
          )}
        </div>
        {isHrefOn(businessRoutes.build) && (
          <Link href={businessRoutes.build} className={buyClassName}>
            {t("buyMore")}
          </Link>
        )}
      </header>

      {company.on_hold && (
        <p
          role="status"
          className="mt-6 rounded-2xl border border-destructive/40 bg-destructive/10 px-5 py-4 text-[15px]"
        >
          {t("onHold")}
        </p>
      )}

      <nav
        aria-label={t("title")}
        className="mt-8 overflow-x-auto border-b border-border scrollbar-none [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex gap-6">
          {tabs.map(({ key, href }) => (
            <li key={key} className="shrink-0">
              <Link
                href={href}
                aria-current={key === tab ? "page" : undefined}
                className={cn(
                  "block border-b-2 py-3 text-[15px] font-semibold",
                  key === tab
                    ? "border-primary text-primary"
                    : "border-transparent text-foreground-2 hover:text-foreground",
                )}
              >
                {t(`tabs.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-8">{children}</div>
    </Container>
  );
}
