import type { Metadata } from "next";
import Image from "next/image";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/time";
import { siteUrl } from "@/lib/api/site-url";
import { companyLogoSrc } from "@/lib/corporate";
import { redeemHref } from "@/lib/company-voucher";
import { getPortalOverview, getPortalVouchers } from "@/lib/portal";
import {
  loadPortalVoucherParams,
  portalVoucherSearch,
} from "@/lib/business-search-params";
import { businessRoutes } from "@/constants/business";
import BackLink from "@/components/reusable/detail/back-link";
import PageNav from "@/components/reusable/page-nav";
import BoardingPassQr from "@/components/booking/boarding-pass-qr";
import PrintButton from "@/components/business/portal/print-button";

// Ten cards a sheet, up to the most the API gives in one page.
const CARDS_PER_PAGE = 200;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.portal.cards");

  return { title: t("title"), robots: { index: false } };
}

// The codes as cards to print or save as a PDF, with the voucher page's
// filters. Outside (main), so the site's header and footer stay off the
// paper. Only codes that can still be used get a card.
export default async function PortalCardsPage({
  searchParams,
}: PageProps<"/[locale]/business/portal/cards">) {
  const filter = await loadPortalVoucherParams(searchParams);
  const [t, format, locale, overview, vouchers] = await Promise.all([
    getTranslations("Pages.ForBusiness.portal.cards"),
    getFormatter(),
    getLocale() as Promise<Locale>,
    getPortalOverview(),
    getPortalVouchers(
      { ...filter, status: filter.status ?? "ready" },
      CARDS_PER_PAGE,
    ),
  ]);
  const cards = await Promise.all(
    vouchers.data
      .filter((voucher) => voucher.status === "ready")
      .map(async (voucher) => ({
        ...voucher,
        url: await siteUrl(redeemHref(voucher.code)),
      })),
  );
  const logo = companyLogoSrc(overview?.company ?? null);

  return (
    <main className="mx-auto w-full max-w-220 px-5 py-8 print:max-w-none print:p-0">
      <div className="mb-8 flex flex-col gap-4 print:hidden">
        <BackLink
          href={`${businessRoutes.vouchers}${portalVoucherSearch(filter)}`}
          label={t("back")}
          className="w-fit justify-start font-semibold"
        />
        <h1 className="font-big-shoulders text-[40px] font-extrabold leading-tight">
          {t("title")}
        </h1>
        <p className="text-[15px] text-foreground-2">
          {cards.length ? t("text", { count: cards.length }) : t("empty")}
        </p>
        {cards.length > 0 && <PrintButton label={t("print")} />}
        <PageNav
          label={t("pagination")}
          page={vouchers.meta.current_page}
          lastPage={vouchers.meta.last_page}
          href={(page) =>
            `${businessRoutes.cards}${portalVoucherSearch({ ...filter, page })}`
          }
        />
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2 print:gap-[4mm]">
        {cards.map((card) => (
          <li
            key={card.code}
            className="flex min-h-[52mm] break-inside-avoid items-center justify-between gap-4 rounded-[14px] border border-ink/30 bg-white p-4 text-ink"
          >
            <div className="flex min-w-0 flex-col gap-2 self-stretch">
              {logo ? (
                <Image
                  src={logo}
                  alt={overview?.company.name ?? ""}
                  width={120}
                  height={32}
                  unoptimized
                  loading="eager"
                  className="h-8 w-auto max-w-[120px] self-start object-contain"
                />
              ) : (
                <span className="text-[13px] font-bold">
                  {overview?.company.name}
                </span>
              )}
              <span className="font-big-shoulders text-[20px] font-extrabold leading-tight rtl:leading-[1.3]">
                {card.product.name[locale]}
              </span>
              <span className="mt-auto flex flex-col gap-0.5 text-[12px] text-ink-2">
                <bdi dir="ltr" className="font-mono text-[13px] font-bold text-ink">
                  {card.code}
                </bdi>
                {t("validUntil", {
                  date: formatDate(format, card.expires_on, {
                    dateStyle: "medium",
                  }),
                })}
                <span>{t("scan")}</span>
              </span>
            </div>
            <BoardingPassQr
              qr={card.url}
              label={card.code}
              size={96}
              className="shrink-0 p-0"
            />
          </li>
        ))}
      </ul>
    </main>
  );
}
