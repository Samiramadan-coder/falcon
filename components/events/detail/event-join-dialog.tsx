"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Banknote, CreditCard, Minus, Plus, Ticket, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ticketsHref } from "@/constants/events";
import type { Money } from "@/types/fleet";
import { registerForEvent } from "@/lib/api/event-registrations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import SubmitBtn from "@/components/reusable/submit-btn";
import { useMoney } from "@/components/booking/use-money";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type Method = "wallet" | "online" | "pay_on_arrival";

export type JoinOptions = {
  // The event's slug (the API also takes the id).
  eventKey: string;
  // Each ticket's name when its field is left blank.
  accountName: string;
  unitPrice: Money;
  isFree: boolean;
  // Already less the tickets they hold.
  maxTickets: number;
  // Pending and active tickets they hold for this event.
  heldTickets: number;
  vatRatePercent: number;
  pricesIncludeVat: boolean;
  // Empty for free events, and for paid ones while neither is on.
  methods: Method[];
  walletBalance: Money | null;
};

const methodIcons = {
  wallet: Wallet,
  online: CreditCard,
  pay_on_arrival: Banknote,
} as const;

// The registration popup for signed-in customers: how many tickets, a name
// per ticket and, for paid events, wallet or card. Free events and wallet
// payments are confirmed at once and open the registration's page; a card
// payment goes to the gateway, which sends the customer back to /tickets.
export default function EventJoinDialog({
  label,
  title,
  className,
  options,
}: {
  label: string;
  // The event name, shown as the popup title.
  title: string;
  className: string;
  options: JoinOptions;
}) {
  const t = useTranslations("Pages.Events.detail.joinDialog");
  const money = useMoney();
  const router = useRouter();
  const { unitPrice, isFree, maxTickets, methods, walletBalance } = options;
  const currency = unitPrice.currency;

  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [names, setNames] = useState<string[]>([]);
  const [method, setMethod] = useState<Method | null>(methods[0] ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // One per submitted form: a retry of the same one can't register twice,
  // and a changed form isn't refused as a reused key.
  const idempotencyKey = useRef("");
  const changed = () => {
    idempotencyKey.current = "";
    setError(null);
  };

  const subtotal = unitPrice.amount * quantity;
  const vat = options.pricesIncludeVat
    ? 0
    : Math.round((subtotal * options.vatRatePercent) / 100);
  const total = subtotal + vat;
  const walletShort =
    method === "wallet" &&
    walletBalance !== null &&
    walletBalance.amount < total;
  const cannotPay = !isFree && method === null;

  const setCount = (next: number) => {
    setQuantity(Math.min(maxTickets, Math.max(1, next)));
    changed();
  };

  const onOpenChange = (next: boolean) => {
    if (submitting) return;
    setOpen(next);
    if (next) changed();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (cannotPay || walletShort) return;
    idempotencyKey.current ||= crypto.randomUUID();
    setSubmitting(true);
    setError(null);
    try {
      const typed = names.slice(0, quantity).map((name) => name.trim());
      const result = await registerForEvent(
        options.eventKey,
        {
          quantity,
          ...(isFree || !method ? {} : { paymentMethod: method }),
          // Only sent once a name is typed; blanks take the account name.
          ...(typed.some(Boolean)
            ? {
                attendees: Array.from(
                  { length: quantity },
                  (_, index) => typed[index] || options.accountName,
                ),
              }
            : {}),
        },
        idempotencyKey.current,
      );
      if (!result.ok) {
        setError(result.message);
        // Spots or the limit may have changed since the page loaded.
        router.refresh();
        return;
      }
      const { registration, checkout } = result.data;
      if (checkout) {
        // The gateway's page; it sends the customer back to /tickets.
        window.location.assign(checkout.url);
        return;
      }
      toast.success(t("done"));
      router.push(ticketsHref(registration.reference));
    } finally {
      setSubmitting(false);
    }
  };

  const submitLabel = isFree
    ? t("submitFree", { count: quantity })
    : method === "online"
      ? t("submitCard", { amount: money(total, currency) })
      : method === "pay_on_arrival"
        ? t("submitArrival", { amount: money(total, currency) })
        : t("submitWallet", { amount: money(total, currency) });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <button type="button" className={className}>
          {label}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] gap-5 overflow-y-auto rounded-2xl border border-border bg-card p-6 text-card-foreground sm:max-w-md">
        <DialogHeader className="items-center gap-3 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Ticket className="size-7" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <DialogTitle className="font-big-shoulders text-[24px] font-extrabold leading-tight">
            {title}
          </DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed text-foreground-2">
            {t("description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <div className="flex flex-col gap-2">
            <Label id="join-quantity-label" className="text-[13px]">
              {t("quantity")}
            </Label>
            <div
              role="group"
              aria-labelledby="join-quantity-label"
              className="flex items-center gap-3"
            >
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t("decrease")}
                disabled={quantity <= 1}
                onClick={() => setCount(quantity - 1)}
                className="size-11 cursor-pointer rounded-xl"
              >
                <Minus className="size-4" aria-hidden="true" />
              </Button>
              <output
                aria-live="polite"
                className="min-w-10 text-center font-big-shoulders text-[26px] font-extrabold"
              >
                {quantity}
              </output>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={t("increase")}
                disabled={quantity >= maxTickets}
                onClick={() => setCount(quantity + 1)}
                className="size-11 cursor-pointer rounded-xl"
              >
                <Plus className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <p className="text-[13px] text-foreground-2">
              {options.heldTickets > 0
                ? t("quantityHintMore", { count: maxTickets })
                : t("quantityHint", { count: maxTickets })}
            </p>
          </div>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2 text-[13px] font-medium">
              {t("attendees")}
            </legend>
            {Array.from({ length: quantity }, (_, index) => (
              <Input
                key={index}
                aria-label={t("attendee", { number: index + 1 })}
                value={names[index] ?? ""}
                placeholder={`${t("attendee", { number: index + 1 })} · ${options.accountName}`}
                maxLength={120}
                autoComplete="off"
                onChange={(event) => {
                  const next = [...names];
                  next[index] = event.target.value;
                  setNames(next);
                  changed();
                }}
                className="h-11 rounded-xl bg-background/60"
              />
            ))}
            <p className="text-[13px] text-foreground-2">
              {t("attendeesHint")}
            </p>
          </fieldset>

          {!isFree && (
            <div className="flex flex-col gap-2.5">
              <Label id="join-method-label" className="text-[13px]">
                {t("payment")}
              </Label>
              {methods.length ? (
                <div
                  role="radiogroup"
                  aria-labelledby="join-method-label"
                  className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2"
                >
                  {methods.map((value) => {
                    const Icon = methodIcons[value];
                    const active = value === method;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setMethod(value);
                          changed();
                        }}
                        className={cn(
                          "flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-border bg-background/60 px-3.5 py-3 text-start transition-colors hover:border-primary/50",
                          active && "border-primary bg-primary/10",
                        )}
                      >
                        <span
                          className={cn(
                            "flex items-center gap-2 text-[14px] font-semibold",
                            active && "text-primary",
                          )}
                        >
                          <Icon className="size-4" aria-hidden="true" />
                          {t(`methods.${value}`)}
                        </span>
                        {value === "wallet" && walletBalance && (
                          <span className="text-[12px] text-foreground-2">
                            {t("walletBalance", {
                              amount: money(
                                walletBalance.amount,
                                walletBalance.currency,
                              ),
                            })}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[14px] text-foreground-2">{t("noMethod")}</p>
              )}
              {method === "online" && (
                <p className="text-[13px] text-foreground-2">{t("cardNote")}</p>
              )}
              {method === "pay_on_arrival" && (
                <p className="text-[13px] text-foreground-2">
                  {t("arrivalNote", { total: money(total, currency) })}
                </p>
              )}
              {walletShort && (
                <p className="text-[13px] text-destructive">
                  {t("walletShort")}
                </p>
              )}
            </div>
          )}

          <dl className="flex flex-col gap-2.5 rounded-xl border border-border bg-background/40 p-4 text-[14px]">
            {isFree ? (
              <Row label={t("total")} value={t("free")} strong />
            ) : (
              <>
                <Row
                  label={t("subtotal", {
                    count: quantity,
                    price: money(unitPrice.amount, currency),
                  })}
                  value={money(subtotal, currency)}
                />
                {vat > 0 && (
                  <Row
                    label={t("vat", { rate: options.vatRatePercent })}
                    value={money(vat, currency)}
                  />
                )}
                <Separator />
                <Row label={t("total")} value={money(total, currency)} strong />
                {options.pricesIncludeVat && (
                  <p className="text-[12px] text-foreground-2">
                    {t("vatIncluded")}
                  </p>
                )}
              </>
            )}
          </dl>

          {error && (
            <p role="alert" className="text-[14px] text-destructive">
              {error}
            </p>
          )}

          <DialogFooter className="mx-0 mb-0 gap-2 border-0 bg-transparent p-0 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => onOpenChange(false)}
              className="h-12 flex-1 cursor-pointer rounded-2xl text-foreground"
            >
              {t("cancel")}
            </Button>
            <SubmitBtn
              disabled={cannotPay || walletShort}
              loading={submitting}
              label={submitLabel}
              loadingLabel={t("submitting")}
              className="h-12 flex-2 rounded-2xl text-[14px]"
            />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Row({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex justify-between gap-4",
        strong && "text-[16px] font-bold",
      )}
    >
      <dt className={cn(!strong && "text-foreground-2")}>{label}</dt>
      <dd className={cn("text-end font-semibold", strong && "text-primary")}>
        {value}
      </dd>
    </div>
  );
}
