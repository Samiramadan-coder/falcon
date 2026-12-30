"use client";

import { useState } from "react";
import { QrCode } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { translateOr } from "@/lib/translate-or";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/time";
import { redeemHref } from "@/lib/company-voucher";
import { businessRoutes } from "@/constants/business";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import CopyCode from "@/components/business/orders/copy-code";
import type { PortalVoucher } from "@/types/portal";
import ExtensionDialog from "./extension-dialog";
import ResendVoucher from "./resend-voucher";
import VoucherQr from "./voucher-qr";

const statusClassName: Record<string, string> = {
  unassigned: "bg-foreground/10 text-foreground-2",
  scheduled: "bg-amber-500/12 text-amber-400",
  sent: "bg-emerald-500/12 text-emerald-400",
  booked: "bg-primary/12 text-primary",
  used: "bg-sky-500/12 text-sky-400",
  expired: "bg-destructive/12 text-destructive",
  void: "bg-destructive/12 text-destructive",
};

// A ready code is told apart by its recipient.
const statusOf = ({ status, recipient }: PortalVoucher) =>
  status !== "ready"
    ? status
    : !recipient
      ? "unassigned"
      : recipient.sent_at
        ? "sent"
        : "scheduled";

// A used voucher wasn't always flown.
const labelOf = (voucher: PortalVoucher) =>
  voucher.status === "used" && voucher.used_reason
    ? `usedReasons.${voucher.used_reason}`
    : `statuses.${statusOf(voucher)}`;

// The API sends a voucher again only while it can still be flown.
const canResend = ({ status, recipient }: PortalVoucher) =>
  !!recipient?.sent_at && (status === "ready" || status === "booked");

// Only these can be given more time. An expired code too: the API still keeps
// it as ready.
const canExtend = ({ status }: PortalVoucher) =>
  status === "ready" || status === "booked" || status === "expired";

export default function PortalVoucherTable({
  vouchers,
}: {
  vouchers: PortalVoucher[];
}) {
  const t = useTranslations("Pages.ForBusiness.portal.vouchers");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const [picked, setPicked] = useState<string[]>([]);
  const [shown, setShown] = useState<PortalVoucher | null>(null);
  const extendable = vouchers.filter(canExtend);
  const selected = vouchers.filter(({ code }) => picked.includes(code));
  const date = (value: string) =>
    formatDate(format, value);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-foreground-2" aria-live="polite">
          {selected.length
            ? t("selected", { count: selected.length })
            : t("selectHint")}
        </p>
        {selected.length > 0 && (
          <ExtensionDialog
            vouchers={selected}
            onDone={() => setPicked([])}
          />
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card">
        {/* Small tablets fold the expiry date under the experience. */}
        <Table className="md:max-lg:[&_td]:px-2 md:max-lg:[&_th]:px-2 [&_td]:px-3 [&_td]:py-3 [&_th]:px-3 [&_th]:text-start">
          <TableHeader>
            <TableRow>
              <TableHead className="w-10 ps-4! pe-0!">
                <Checkbox
                  aria-label={t("selectAll")}
                  disabled={!extendable.length}
                  checked={
                    extendable.length > 0 &&
                    selected.length === extendable.length
                  }
                  onCheckedChange={(on) =>
                    setPicked(
                      on === true ? extendable.map(({ code }) => code) : [],
                    )
                  }
                />
              </TableHead>
              {(["code", "product", "status", "recipient", "expires"] as const).map(
                (column) => (
                  <TableHead
                    key={column}
                    className={cn(column === "expires" && "md:max-lg:hidden")}
                  >
                    {t(`columns.${column}`)}
                  </TableHead>
                ),
              )}
              <TableHead>
                <span className="sr-only">{t("qr")}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vouchers.map((voucher) => {
              const { code, recipient, booking } = voucher;
              const status = statusOf(voucher);
              const usable = voucher.status === "ready";

              return (
                <TableRow key={code}>
                  <TableCell className="ps-4! pe-0!">
                    <Checkbox
                      aria-label={t("select", { code })}
                      disabled={!canExtend(voucher)}
                      checked={picked.includes(code)}
                      onCheckedChange={(on) =>
                        setPicked((codes) =>
                          on === true
                            ? [...codes, code]
                            : codes.filter((item) => item !== code),
                        )
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1">
                      <span dir="ltr" className="font-mono font-semibold">
                        {code}
                      </span>
                      {usable && <CopyCode code={code} />}
                    </span>
                    <bdi dir="ltr" className="text-[13px] text-foreground-2">
                      {voucher.order}
                    </bdi>
                  </TableCell>
                  <TableCell className="min-w-44 whitespace-normal md:max-lg:min-w-28">
                    {voucher.product.name[locale]}
                    <span className="hidden text-[13px] text-foreground-2 md:max-lg:block">
                      {t("columns.expires")} {date(voucher.expires_on)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        "h-6 px-2.5 text-[13px]",
                        statusClassName[status] ??
                          "bg-foreground/10 text-foreground-2",
                      )}
                    >
                      {translateOr(t, labelOf(voucher), status)}
                    </Badge>
                    {booking && (
                      <span className="mt-1 block text-[13px] text-foreground-2">
                        <bdi dir="ltr">{booking.reference}</bdi>
                        {" · "}
                        {date(booking.starts_at)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {recipient ? (
                      <>
                        <span className="block font-semibold">
                          {recipient.name}
                        </span>
                        <span className="block text-[13px] text-foreground-2">
                          <bdi
                            dir="ltr"
                            className="md:max-lg:whitespace-normal md:max-lg:break-all"
                          >
                            {recipient.email}
                          </bdi>
                        </span>
                        {(recipient.sent_at || recipient.send_on) && (
                          <span className="block text-[13px] text-foreground-2">
                            {recipient.sent_at
                              ? t("sentOn", { date: date(recipient.sent_at) })
                              : t("sendsOn", {
                                  date: date(recipient.send_on ?? ""),
                                })}
                          </span>
                        )}
                        {canResend(voucher) && (
                          <ResendVoucher code={code} email={recipient.email} />
                        )}
                      </>
                    ) : status === "unassigned" ? (
                      <Link
                        href={businessRoutes.sendProduct(voucher.product.key)}
                        aria-label={t("assignLabel", { code })}
                        className={cn(
                          buttonVariants({ variant: "outline" }),
                          "h-10 rounded-xl px-3.5 text-[13px] font-semibold text-primary",
                        )}
                      >
                        {t("assign")}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="md:max-lg:hidden">
                    {date(voucher.expires_on)}
                  </TableCell>
                  <TableCell>
                    {usable && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t("showQr", { code })}
                        onClick={() => setShown(voucher)}
                        className="cursor-pointer text-foreground-2 hover:text-primary"
                      >
                        <QrCode className="size-4" aria-hidden="true" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!shown} onOpenChange={(open) => !open && setShown(null)}>
        <DialogContent className="rounded-2xl border border-border bg-card p-6 text-card-foreground sm:max-w-sm">
          {shown && (
            <>
              <DialogHeader className="pr-8">
                <DialogTitle dir="ltr" className="font-mono rtl:text-end">
                  {shown.code}
                </DialogTitle>
                <DialogDescription className="text-foreground-2">
                  {t("qrHint")}
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-center">
                <VoucherQr
                  url={`${window.location.origin}${redeemHref(shown.code)}`}
                  label={t("showQr", { code: shown.code })}
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
