import Image from "next/image";
import { Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import giftBox from "@/public/images/biz-gift-box.png";
import {
  businessRoutes,
  corporateConfig,
  printFeatures,
} from "@/constants/business";
import { formatAmount } from "@/lib/utils";
import PillLink from "@/components/reusable/pill-link";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import VoucherQr from "./voucher-qr";

export default async function BusinessPrint() {
  const t = await getTranslations();
  const price = (amount: number) =>
    t("Pages.ForBusiness.price", { amount: formatAmount(amount) });

  return (
    <section className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <motion.div {...fadeUp()} className="flex flex-col items-start gap-6">
        <h2 className="text-balance font-big-shoulders text-[44px] font-extrabold leading-[0.95] md:text-[64px] rtl:leading-[1.15] rtl:md:text-[52px]">
          {t("Pages.ForBusiness.print.title")}
        </h2>
        <p className="max-w-130 text-pretty text-[18px] leading-relaxed text-foreground-2">
          {t("Pages.ForBusiness.print.description")}
        </p>

        <ul className="flex flex-col gap-3">
          {printFeatures.map((key) => (
            <li key={key} className="flex items-center gap-3 text-[17px]">
              <Check
                className="size-4.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              {t(`Pages.ForBusiness.print.features.${key}`)}
            </li>
          ))}
        </ul>

        <ul className="flex flex-wrap gap-2.5 text-[15px] font-bold">
          <li className="rounded-full border border-primary/60 px-4 py-2 text-primary">
            {t("Pages.ForBusiness.print.perCard", {
              price: price(corporateConfig.printedCard.feeAed),
            })}
          </li>
          <li className="rounded-full border border-border px-4 py-2 text-foreground-2">
            {t("Pages.ForBusiness.print.leadTime", {
              days: corporateConfig.printedCard.leadWorkingDays,
            })}
          </li>
          <li className="rounded-full border border-border px-4 py-2 text-foreground-2">
            {t("Pages.ForBusiness.print.logoFee", {
              price: price(corporateConfig.companyLogoFeeAed),
            })}
          </li>
        </ul>

        <PillLink href={businessRoutes.build}>
          {t("Pages.ForBusiness.hero.build")}
        </PillLink>
      </motion.div>

      <motion.div {...fadeUp()}>
        <div className="relative aspect-4/3 w-full overflow-hidden rounded-[32px] border border-border">
          <Image
            src={giftBox}
            alt={t("Pages.ForBusiness.print.imageAlt")}
            fill
            sizes="(min-width: 1024px) 680px, 100vw"
            placeholder="blur"
            className="object-cover rtl:-scale-x-100"
          />

          <div
            aria-hidden="true"
            className="absolute bottom-[8%] end-[5%] w-[64%] -rotate-5 rtl:rotate-5"
          >
            <div className="flex aspect-8/5 w-full gap-3 rounded-[18px] border border-primary/50 bg-linear-to-br from-card-2 to-card p-4 shadow-[0_28px_60px_rgba(0,0,0,0.5)]">
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <span className="self-start rounded-md border border-dashed border-foreground/40 px-2 py-1 text-[12px] leading-none text-foreground-2">
                  {t("Pages.ForBusiness.voucher.logo")}
                </span>
                <div className="flex flex-col gap-1.5">
                  <p className="font-big-shoulders text-[22px] font-extrabold leading-none md:text-[26px] rtl:leading-[1.3]">
                    {t("Pages.ForBusiness.voucher.label")}
                  </p>
                  <p
                    dir="ltr"
                    className="text-start text-[12px] leading-none text-primary"
                  >
                    EFA-2026-0147
                  </p>
                </div>
              </div>

              <div className="flex w-[34%] shrink-0 items-center self-center rounded-lg bg-foreground p-1.5">
                <VoucherQr className="h-auto w-full" />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
