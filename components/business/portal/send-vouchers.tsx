"use client";

import { useRef, useState } from "react";
import { CircleCheck, Download, Plus, Trash2, Upload } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/time";
import { businessRoutes } from "@/constants/business";
import { EVENT_TIME_ZONE } from "@/constants/events";
import { sendVouchers } from "@/lib/api/portal";
import { useToday } from "@/hooks/use-today";
import {
  MAX_BYTES,
  MAX_ROWS,
  parseRecipients,
  recipientErrors,
  recipientsCsv,
  type Recipient,
  type RecipientProduct,
} from "@/lib/recipients-csv";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import SectionCard from "@/components/business/section-card";
import type { RecipientsResult } from "@/types/portal";

const steps = ["file", "check", "message", "confirm"] as const;
type Step = (typeof steps)[number];

// Rows drawn at once: a file can have a thousand. The ones to fix come first.
const SHOWN_ROWS = 50;
const MESSAGE_MAX = 500;

const pillClassName = "h-12 w-fit gap-2 rounded-full px-6 font-bold";
const cellClassName = "h-11 rounded-xl bg-background px-3";
const selectClassName = cn(cellClassName, "w-full data-[size=default]:h-11");

type ServerRow = { row: number; messages: string[] };

// data.rows of recipients_invalid; anything else reads as no rows.
function serverRows(data: unknown): ServerRow[] {
  const rows = (data as { rows?: unknown } | null | undefined)?.rows;
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((item: { row?: unknown; errors?: unknown }) =>
    typeof item?.row === "number" && Array.isArray(item.errors)
      ? [
          {
            row: item.row,
            messages: item.errors
              .map((error: { message?: unknown }) => error?.message)
              .filter((text): text is string => typeof text === "string"),
          },
        ]
      : [],
  );
}

// Emails a voucher to each person on a list: the list (a CSV or typed in),
// its mistakes, the message and the day, then a last look before it goes.
export default function SendVouchers({
  products,
  unassigned,
}: {
  products: RecipientProduct[];
  // Codes with nobody on them yet: the most that can be sent.
  unassigned: number;
}) {
  const t = useTranslations("Pages.ForBusiness.portal.send");
  const tCommon = useTranslations("Auth.Common");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const today = useToday(EVENT_TIME_ZONE);
  const fileInput = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);

  const [step, setStep] = useState<Step>("file");
  const [rows, setRows] = useState<Recipient[]>([]);
  const [language, setLanguage] = useState<Locale>(locale);
  const [sendOn, setSendOn] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const [refused, setRefused] = useState<ServerRow[]>([]);
  const [result, setResult] = useState<RecipientsResult | null>(null);

  const errorsOf = (row: Recipient) => recipientErrors(row, products, today);
  const invalid = rows.filter((row) => errorsOf(row).length > 0).length;
  const tooMany = rows.length > unassigned;
  const productName = (key: string) =>
    products.find((product) => product.key === key)?.name[locale] ?? key;

  const go = (next: Step) => {
    setError(undefined);
    setStep(next);
  };

  const blankRow = (): Recipient => ({
    id: nextId.current++,
    name: "",
    email: "",
    experience: products.length === 1 ? products[0].key : "",
    language: "",
    send_on: "",
    message: "",
  });

  const readFile = async (file: File) => {
    setError(undefined);
    if (file.size > MAX_BYTES) {
      setError(t("errors.size"));
      return;
    }
    let text: string;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(
        await file.arrayBuffer(),
      );
    } catch {
      setError(t("errors.encoding"));
      return;
    }
    const parsed = parseRecipients(text, products);
    if (!parsed.ok) {
      setError(t(`errors.${parsed.error}`, { max: MAX_ROWS }));
      return;
    }
    const loaded = parsed.rows.map((row) => ({ ...row, id: nextId.current++ }));
    // The rows to fix first.
    setRows([
      ...loaded.filter((row) => errorsOf(row).length > 0),
      ...loaded.filter((row) => errorsOf(row).length === 0),
    ]);
    setRefused([]);
    go("check");
  };

  const downloadTemplate = () => {
    const url = URL.createObjectURL(
      // The BOM makes Excel read it as UTF-8, Arabic names included.
      new Blob(["\uFEFF", recipientsCsv([])], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "voucher-recipients.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const update = (id: number, patch: Partial<Recipient>) =>
    setRows((list) =>
      list.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );

  // What a row gets from the message step where the file left it empty.
  const complete = (row: Recipient): Recipient => ({
    ...row,
    name: row.name.trim(),
    email: row.email.trim(),
    language: row.language || language,
    send_on: row.send_on || sendOn || today,
    message: row.message || message.trim(),
  });
  const ready = rows.map(complete);
  const now = ready.filter((row) => row.send_on <= today).length;

  const send = async () => {
    setSending(true);
    setError(undefined);
    setRefused([]);
    const response = await sendVouchers(recipientsCsv(ready)).catch(() => null);
    setSending(false);
    if (!response) {
      // It may have gone through: sending again would use more codes.
      setError(`${tCommon("genericError")} ${t("errors.unsure")}`);
      return;
    }
    if (!response.ok) {
      setError(response.message);
      setRefused(serverRows(response.data));
      return;
    }
    setResult(response.data);
  };

  const restart = () => {
    setRows([]);
    setMessage("");
    setSendOn("");
    setResult(null);
    go("file");
  };

  if (result) {
    return (
      <section
        role="status"
        className="flex flex-col gap-4 rounded-[28px] border border-primary/60 bg-card p-6 md:p-8"
      >
        <CircleCheck className="size-10 text-primary" aria-hidden="true" />
        <h2 className="font-big-shoulders text-[30px] font-extrabold">
          {t("done.title", { count: result.assigned })}
        </h2>
        <p className="text-[15px] text-foreground-2">
          {t("done.text", { now: result.sent_now, later: result.scheduled })}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={businessRoutes.vouchers}
            className={cn(buttonVariants(), pillClassName)}
          >
            {t("done.vouchers")}
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={restart}
            className={cn(pillClassName, "cursor-pointer")}
          >
            {t("done.again")}
          </Button>
        </div>
      </section>
    );
  }

  const backButton = (to: Step) => (
    <Button
      type="button"
      variant="outline"
      disabled={sending}
      onClick={() => go(to)}
      className={cn(pillClassName, "cursor-pointer")}
    >
      {t("back")}
    </Button>
  );
  const alert = error && (
    <p role="alert" className="text-[14px] text-destructive">
      {error}
    </p>
  );
  const current = steps.indexOf(step);

  return (
    <div className="flex flex-col gap-6">
      <ol className="grid grid-cols-4 gap-2 text-[13px]">
        {steps.map((item, index) => (
          <li
            key={item}
            aria-current={index === current ? "step" : undefined}
            className={cn(
              "border-t-4 pt-2",
              index <= current
                ? "border-primary font-semibold"
                : "border-foreground/10 text-foreground-2",
            )}
          >
            {index + 1}. {t(`steps.${item}`)}
          </li>
        ))}
      </ol>

      {step === "file" && (
        <SectionCard
          id="send-file"
          title={t("file.title")}
          description={t("file.unassigned", { count: unassigned })}
        >
          <div className="flex flex-col gap-2 text-[14px] text-foreground-2">
            <p>{t("file.text", { max: MAX_ROWS })}</p>
            <p>{t("file.experiences")}</p>
            <ul className="list-disc ps-5">
              {products.map((product) => (
                <li key={product.key}>
                  <bdi dir="ltr" className="font-mono">
                    {product.key}
                  </bdi>
                  {" · "}
                  {product.name[locale]}
                </li>
              ))}
            </ul>
          </div>
          {alert}
          <input
            ref={fileInput}
            type="file"
            accept=".csv,text/csv"
            aria-label={t("file.upload")}
            className="sr-only"
            tabIndex={-1}
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Lets the same file be picked again once it is fixed.
              event.target.value = "";
              if (file) readFile(file);
            }}
          />
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              disabled={!unassigned || !today}
              onClick={() => fileInput.current?.click()}
              className={cn(pillClassName, "cursor-pointer")}
            >
              <Upload className="size-4" aria-hidden="true" />
              {t("file.upload")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={downloadTemplate}
              className={cn(pillClassName, "cursor-pointer")}
            >
              <Download className="size-4" aria-hidden="true" />
              {t("file.template")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={!unassigned || !today}
              onClick={() => {
                setRows([blankRow()]);
                go("check");
              }}
              className={cn(pillClassName, "cursor-pointer")}
            >
              {t("file.manual")}
            </Button>
          </div>
        </SectionCard>
      )}

      {step === "check" && (
        <SectionCard
          id="send-check"
          title={t("check.title")}
          description={t("check.counts", {
            total: rows.length,
            invalid,
          })}
        >
          {tooMany && (
            <p role="alert" className="text-[14px] text-destructive">
              {t("check.tooMany", { count: unassigned })}
            </p>
          )}
          {rows.length > SHOWN_ROWS && (
            <p className="text-[14px] text-foreground-2">
              {t("check.shown", { shown: SHOWN_ROWS, total: rows.length })}
            </p>
          )}
          <ul className="flex flex-col gap-3">
            {rows.slice(0, SHOWN_ROWS).map((row, index) => {
              const errors = errorsOf(row);

              return (
                <li
                  key={row.id}
                  className={cn(
                    "flex flex-col gap-2 rounded-2xl border p-3",
                    errors.length ? "border-destructive/50" : "border-border",
                  )}
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                    <Input
                      value={row.name}
                      aria-label={t("check.name", { row: index + 1 })}
                      placeholder={t("check.namePlaceholder")}
                      aria-invalid={errors.includes("name")}
                      onChange={(event) =>
                        update(row.id, { name: event.target.value })
                      }
                      className={cellClassName}
                    />
                    <Input
                      type="email"
                      dir="ltr"
                      value={row.email}
                      aria-label={t("check.email", { row: index + 1 })}
                      placeholder="name@example.com"
                      aria-invalid={errors.includes("email")}
                      onChange={(event) =>
                        update(row.id, { email: event.target.value })
                      }
                      className={cellClassName}
                    />
                    <Select
                      value={
                        products.some(({ key }) => key === row.experience)
                          ? row.experience
                          : ""
                      }
                      onValueChange={(experience) =>
                        update(row.id, { experience })
                      }
                    >
                      <SelectTrigger
                        aria-label={t("check.experience", { row: index + 1 })}
                        aria-invalid={errors.includes("experience")}
                        className={selectClassName}
                      >
                        <SelectValue
                          placeholder={
                            row.experience || t("check.experiencePlaceholder")
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((product) => (
                          <SelectItem key={product.key} value={product.key}>
                            {product.name[locale]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t("check.remove", { row: index + 1 })}
                      onClick={() =>
                        setRows((list) =>
                          list.filter((item) => item.id !== row.id),
                        )
                      }
                      className="size-11 cursor-pointer text-foreground-2 hover:text-destructive"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                  {errors.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-destructive">
                      {errors.map((key) => (
                        <span key={key}>{t(`check.errors.${key}`)}</span>
                      ))}
                      {/* These two have no box here: the next step sets them. */}
                      {(errors.includes("language") ||
                        errors.includes("send_on")) && (
                        <button
                          type="button"
                          onClick={() =>
                            update(row.id, {
                              ...(errors.includes("language") && {
                                language: "",
                              }),
                              ...(errors.includes("send_on") && {
                                send_on: "",
                              }),
                            })
                          }
                          className="cursor-pointer font-semibold text-primary underline underline-offset-4"
                        >
                          {t("check.clear")}
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <Button
            type="button"
            variant="outline"
            disabled={rows.length >= Math.min(unassigned, MAX_ROWS)}
            onClick={() => setRows((list) => [blankRow(), ...list])}
            className="h-11 w-fit cursor-pointer gap-2 rounded-xl px-5 font-semibold"
          >
            <Plus className="size-4" aria-hidden="true" />
            {t("check.add")}
          </Button>
          <div className="flex flex-wrap gap-3">
            {backButton("file")}
            <Button
              type="button"
              disabled={!rows.length || invalid > 0 || tooMany}
              onClick={() => go("message")}
              className={cn(pillClassName, "cursor-pointer")}
            >
              {t("next")}
            </Button>
          </div>
        </SectionCard>
      )}

      {step === "message" && (
        <SectionCard
          id="send-message"
          title={t("message.title")}
          description={t("message.text")}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <LabeledField
              id="send-on"
              label={t("message.date")}
              error={
                sendOn && sendOn < today
                  ? { type: "custom", message: t("check.errors.send_on") }
                  : undefined
              }
            >
              <Input
                id="send-on"
                type="date"
                min={today}
                value={sendOn}
                onChange={(event) => setSendOn(event.target.value)}
                className={cn(controlClassName, "scheme-dark")}
              />
              <p className="text-[13px] text-foreground-2">
                {t("message.dateHint")}
              </p>
            </LabeledField>
            <LabeledField id="send-language" label={t("message.language")}>
              <Select
                value={language}
                onValueChange={(value) => setLanguage(value as Locale)}
              >
                <SelectTrigger
                  id="send-language"
                  className={cn(controlClassName, "data-[size=default]:h-13")}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ar">العربية</SelectItem>
                </SelectContent>
              </Select>
            </LabeledField>
          </div>
          <LabeledField id="send-text" label={t("message.body")}>
            <textarea
              id="send-text"
              rows={4}
              maxLength={MESSAGE_MAX}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={t("message.placeholder")}
              className={cn(controlClassName, "h-auto resize-y py-3")}
            />
          </LabeledField>
          <div className="flex flex-wrap gap-3">
            {backButton("check")}
            <Button
              type="button"
              disabled={!!sendOn && sendOn < today}
              onClick={() => go("confirm")}
              className={cn(pillClassName, "cursor-pointer")}
            >
              {t("next")}
            </Button>
          </div>
        </SectionCard>
      )}

      {step === "confirm" && (
        <SectionCard
          id="send-confirm"
          title={t("confirm.title", { count: ready.length })}
          description={t("confirm.text", {
            now,
            later: ready.length - now,
          })}
        >
          <ul className="divide-y divide-border rounded-2xl border border-border px-4">
            {ready.slice(0, 5).map((row) => (
              <li key={row.id} className="flex flex-col gap-0.5 py-3">
                <span className="text-[15px] font-semibold">
                  {row.name}
                  {" · "}
                  <bdi dir="ltr" className="font-normal text-foreground-2">
                    {row.email}
                  </bdi>
                </span>
                <span className="text-[13px] text-foreground-2">
                  {productName(row.experience)}
                  {" · "}
                  {row.send_on <= today
                    ? t("confirm.today")
                    : formatDate(format, row.send_on, { dateStyle: "medium" })}
                  {" · "}
                  {row.language === "ar" ? "العربية" : "English"}
                </span>
                {row.message && (
                  <span className="whitespace-pre-line text-[14px]">
                    “{row.message}”
                  </span>
                )}
              </li>
            ))}
          </ul>
          {ready.length > 5 && (
            <p className="text-[14px] text-foreground-2">
              {t("confirm.more", { count: ready.length - 5 })}
            </p>
          )}
          {alert}
          {refused.length > 0 && (
            <ul className="flex flex-col gap-1 text-[14px] text-destructive">
              {refused.slice(0, 20).map(({ row, messages }) => (
                <li key={row}>
                  {t("confirm.row", { row })} {messages.join(" ")}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-3">
            {backButton("message")}
            <SubmitBtn
              type="button"
              loading={sending}
              onClick={send}
              label={t("confirm.send", { count: ready.length })}
              className="h-12 w-fit px-6"
            />
          </div>
        </SectionCard>
      )}
    </div>
  );
}
