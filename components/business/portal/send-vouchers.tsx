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
  checkRecipients,
  parseRecipients,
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

// Rows drawn at once: a file can have a thousand.
const PAGE_ROWS = 50;
// Row 1 of the file is its header, so the first person is on row 2. The API
// counts the same way in its messages.
const FIRST_ROW = 2;
const MESSAGE_MAX = 500;

const pillClassName = "h-12 w-fit gap-2 rounded-full px-6 font-bold";
const cellClassName = "h-11 rounded-xl bg-background px-3";
const selectClassName = cn(cellClassName, "w-full data-[size=default]:h-11");

const pageOf = (index: number) => Math.floor(index / PAGE_ROWS);

const emptyRow = (id: number, experience: string): Recipient => ({
  id,
  name: "",
  email: "",
  experience,
  language: "",
  send_on: "",
  message: "",
});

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
  assign,
}: {
  products: RecipientProduct[];
  // Starts on one person for this product, instead of on the file.
  assign?: string;
  // Codes with nobody on them yet: the most that can be sent.
  unassigned: number;
}) {
  const t = useTranslations("Pages.ForBusiness.portal.send");
  const tCommon = useTranslations("Auth.Common");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const today = useToday(EVENT_TIME_ZONE);
  const fileInput = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);

  const [step, setStep] = useState<Step>(assign ? "check" : "file");
  const [rows, setRows] = useState<Recipient[]>(() =>
    assign ? [emptyRow(0, assign)] : [],
  );
  // The list came from a file, so its row numbers mean something.
  const [fromFile, setFromFile] = useState(false);
  const [language, setLanguage] = useState<Locale>(locale);
  const [sendOn, setSendOn] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  // The API's own reasons for refusing rows, by row id. They go once the row
  // changes.
  const [refused, setRefused] = useState<Record<number, string[]>>({});
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<RecipientsResult | null>(null);

  // What the first person is numbered: the file's own rows, or 1 when typed in.
  const firstNumber = fromFile ? FIRST_ROW : 1;
  const checks = checkRecipients(rows, products, today);
  const isInvalid = (index: number) => checks[index].errors.length > 0;
  const invalid = rows.filter((_, index) => isInvalid(index)).length;
  // Only what the company can send; the file may still name the others.
  const owned = products.filter((product) => product.unassigned > 0);
  const tooMany = rows.length > unassigned;
  const productName = (key: string) =>
    products.find((product) => product.key === key)?.name[locale] ?? key;

  const go = (next: Step) => {
    setError(undefined);
    setStep(next);
  };

  const blankRow = () =>
    emptyRow(nextId.current++, owned.length === 1 ? owned[0].key : "");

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
    // In the file's order, so the row numbers match it.
    setRows(loaded);
    setFromFile(true);
    setRefused({});
    // Opens where the first mistake is.
    const first = checkRecipients(loaded, products, today).findIndex(
      ({ errors }) => errors.length > 0,
    );
    setPage(pageOf(Math.max(first, 0)));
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

  const update = (id: number, patch: Partial<Recipient>) => {
    setRows((list) =>
      list.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
    setRefused((reasons) => ({ ...reasons, [id]: [] }));
  };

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
    setRefused({});
    const response = await sendVouchers(recipientsCsv(ready)).catch(() => null);
    setSending(false);
    if (!response) {
      // It may have gone through: sending again would use more codes.
      setError(`${tCommon("genericError")} ${t("errors.unsure")}`);
      return;
    }
    if (!response.ok) {
      // Back to the list, with the reasons on the rows they are about.
      const reasons = serverRows(response.data).flatMap(({ row, messages }) => {
        const index = row - FIRST_ROW;
        return rows[index] ? [{ index, messages }] : [];
      });
      if (reasons.length) {
        setRefused(
          Object.fromEntries(
            reasons.map(({ index, messages }) => [rows[index].id, messages]),
          ),
        );
        setPage(pageOf(Math.min(...reasons.map(({ index }) => index))));
        setStep("check");
      }
      setError(response.message);
      return;
    }
    setResult(response.data);
  };

  const restart = () => {
    setRows([]);
    setMessage("");
    setSendOn("");
    setResult(null);
    setRefused({});
    go("file");
  };

  const lastPage = pageOf(Math.max(rows.length - 1, 0));
  // Removing rows can empty the page shown.
  const shownPage = Math.min(page, lastPage);
  const start = shownPage * PAGE_ROWS;
  // The next page with a row to fix, from the start again after the last.
  const pagesToFix = rows.flatMap((row, index) =>
    isInvalid(index) || refused[row.id]?.length ? [pageOf(index)] : [],
  );
  const nextToFix =
    pagesToFix.find((item) => item > shownPage) ??
    pagesToFix.find((item) => item < shownPage);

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
              {owned.map((product) => (
                <li key={product.key}>
                  <bdi dir="ltr" className="font-mono">
                    {product.key}
                  </bdi>
                  {" · "}
                  {product.name[locale]}
                  {" · "}
                  {t("file.count", { count: product.unassigned })}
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
                setFromFile(false);
                setRefused({});
                setPage(0);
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
          {alert}
          {(fromFile || assign) && (
            <p className="text-[14px] text-foreground-2">
              {t(fromFile ? "check.rowHint" : "check.assignHint")}
            </p>
          )}
          <ul className="flex flex-col gap-3">
            {rows.slice(start, start + PAGE_ROWS).map((row, offset) => {
              const index = start + offset;
              const number = index + firstNumber;
              const { errors, firstIndex } = checks[index];
              const reasons = refused[row.id] ?? [];
              const wrongExperience = (
                ["experience", "none", "notEnough"] as const
              ).some((key) => errors.includes(key));

              return (
                <li
                  key={row.id}
                  className={cn(
                    "flex flex-col gap-2 rounded-2xl border p-3",
                    errors.length || reasons.length
                      ? "border-destructive/50"
                      : "border-border",
                  )}
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[3rem_1fr_1fr_1fr_auto] sm:items-center">
                    <span className="text-[13px] font-semibold text-foreground-2">
                      <span className="sm:sr-only">{t("check.row")} </span>
                      {number}
                    </span>
                    <Input
                      value={row.name}
                      aria-label={t("check.name", { row: number })}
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
                      aria-label={t("check.email", { row: number })}
                      placeholder="name@example.com"
                      aria-invalid={
                        errors.includes("email") || errors.includes("duplicate")
                      }
                      onChange={(event) =>
                        update(row.id, { email: event.target.value })
                      }
                      className={cellClassName}
                    />
                    <Select
                      value={
                        owned.some(({ key }) => key === row.experience)
                          ? row.experience
                          : ""
                      }
                      onValueChange={(experience) =>
                        update(row.id, { experience })
                      }
                    >
                      <SelectTrigger
                        aria-label={t("check.experience", { row: number })}
                        aria-invalid={wrongExperience}
                        className={selectClassName}
                      >
                        <SelectValue
                          placeholder={
                            row.experience
                              ? productName(row.experience)
                              : t("check.experiencePlaceholder")
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {owned.map((product) => (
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
                      aria-label={t("check.remove", { row: number })}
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
                  {(errors.length > 0 || reasons.length > 0) && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-destructive">
                      {errors.map((key) => (
                        <span key={key}>
                          {t(`check.errors.${key}`, {
                            row: (firstIndex ?? 0) + firstNumber,
                            count:
                              products.find((p) => p.key === row.experience)
                                ?.unassigned ?? 0,
                          })}
                        </span>
                      ))}
                      {reasons.map((reason) => (
                        <span key={reason}>{reason}</span>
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
          {(lastPage > 0 || nextToFix !== undefined) && (
            <div className="flex flex-wrap items-center gap-3 text-[14px]">
              <span className="text-foreground-2" aria-live="polite">
                {t("check.shown", {
                  from: start + firstNumber,
                  to: Math.min(start + PAGE_ROWS, rows.length) + firstNumber - 1,
                })}
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={shownPage === 0}
                onClick={() => setPage(shownPage - 1)}
                className="h-10 cursor-pointer rounded-xl px-4"
              >
                {t("check.previous")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={shownPage === lastPage}
                onClick={() => setPage(shownPage + 1)}
                className="h-10 cursor-pointer rounded-xl px-4"
              >
                {t("check.next")}
              </Button>
              {nextToFix !== undefined && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setPage(nextToFix)}
                  className="h-10 cursor-pointer rounded-xl px-4 text-primary"
                >
                  {t("check.nextToFix")}
                </Button>
              )}
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={rows.length >= Math.min(unassigned, MAX_ROWS)}
            onClick={() => {
              // At the end, so the other rows keep their numbers.
              setRows((list) => [...list, blankRow()]);
              setPage(pageOf(rows.length));
            }}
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
                    : formatDate(format, row.send_on)}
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
