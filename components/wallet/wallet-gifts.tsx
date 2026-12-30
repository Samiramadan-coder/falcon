"use client";

import { useLocale, useTranslations } from "next-intl";
import { useDate } from "@/hooks/use-date";
import { translateOr } from "@/lib/translate-or";
import { Link } from "@/i18n/navigation";
import { getDirection, type Locale } from "@/i18n/routing";
import type { Gift } from "@/types/gift";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGiftLabel } from "@/components/gift/use-gift-label";
import { useFeatures } from "@/components/reusable/site-config-provider";
import {
  cardClassName,
  cardTitleClassName,
  tabsListClassName,
  tabsTriggerClassName,
} from "./wallet-ui";

const boxes = ["sent", "received"] as const;

function GiftRow({ gift }: { gift: Gift }) {
  const t = useTranslations("Pages.MyGifts");
  const label = useGiftLabel();
  const date = useDate();
  const sent = gift.direction === "sent";

  return (
    <li className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-background/60 px-4 py-4">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="truncate font-semibold">{label.gift(gift)}</span>
        <span className="truncate text-[14px] text-foreground-2">
          {sent ? t("to") : t("from")}{" "}
          {sent ? gift.recipient.name : gift.sender_name}
        </span>
        <span className="text-[12px] text-foreground-2">
          {gift.code && (
            <>
              <span dir="ltr">{gift.code}</span>
              {" · "}
            </>
          )}
          {gift.redeemed_at
            ? `${t("redeemedOn")} ${date(gift.redeemed_at)}`
            : `${t("expiresOn")} ${date(gift.expires_on)}`}
        </span>
      </div>
      <Badge
        variant="outline"
        className="h-7 shrink-0 px-3 text-[12px] font-semibold"
      >
        {/* The API's raw value for statuses not translated yet. */}
        {translateOr(t, `statuses.${gift.status}`, gift.status)}
      </Badge>
    </li>
  );
}

// The member's gift vouchers, sent and received, under the ledger; the full
// list with booking credits lives on /my-gifts.
export default function WalletGifts({
  sent,
  received,
}: {
  sent: Gift[];
  received: Gift[];
}) {
  const t = useTranslations("Pages.Wallet.gifts");
  const tEmpty = useTranslations("Pages.MyGifts.empty");
  const locale = useLocale() as Locale;
  const { isHrefOn } = useFeatures();
  const gifts = { sent, received };

  return (
    <section className={cardClassName}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={cardTitleClassName}>{t("title")}</h2>
        <div className="flex items-center gap-4 text-[14px] font-semibold">
          <Link
            href="/my-gifts"
            className="text-foreground-2 transition-colors hover:text-foreground"
          >
            {t("viewAll")}
          </Link>
          {isHrefOn("/gift") && (
            <Link
              href="/gift"
              className="text-primary transition-colors hover:text-primary/80"
            >
              {t("send")}
            </Link>
          )}
        </div>
      </div>

      <Tabs defaultValue="sent" dir={getDirection(locale)} className="gap-4">
        <TabsList aria-label={t("tabsLabel")} className={tabsListClassName}>
          {boxes.map((box) => (
            <TabsTrigger
              key={box}
              value={box}
              className={tabsTriggerClassName}
            >
              {t(box, { count: gifts[box].length })}
            </TabsTrigger>
          ))}
        </TabsList>

        {boxes.map((box) => (
          <TabsContent key={box} value={box}>
            {gifts[box].length ? (
              <ul className="flex flex-col gap-3">
                {gifts[box].map((gift) => (
                  <GiftRow key={gift.id} gift={gift} />
                ))}
              </ul>
            ) : (
              <p className="rounded-xl bg-background/60 px-4 py-8 text-center text-[14px] text-foreground-2">
                {tEmpty(box)}
              </p>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
