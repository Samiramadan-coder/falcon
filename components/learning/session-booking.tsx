"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { RotateCw } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/time";
import { useToday } from "@/hooks/use-today";
import { bookSession, getSessionSlots } from "@/lib/api/learning";
import type {
  Instructor,
  SessionAircraft,
  SessionAvailability,
  SessionKind,
  SessionMode,
} from "@/types/learning";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FormError from "@/components/reusable/form-error";
import SubmitBtn from "@/components/reusable/submit-btn";
import BookingCalendar from "@/components/booking/booking-calendar";
import { DetailCard } from "@/components/my-courses/detail-card";

type Loaded =
  | { key: string; ok: true; data: SessionAvailability }
  | { key: string; ok: false; message: string };

const selectClassName =
  "h-12 w-full rounded-[14px] border-border bg-background text-[15px] dark:bg-background dark:hover:bg-background";

// Books a practical session or the checkride: the kind, in person or online,
// the aircraft (in person), a day, a start time and an instructor free at
// that time. The API keeps the aircraft and the instructor for it and checks
// everything again.
export default function SessionBooking({
  reference,
  hubHref,
  canPractical,
  canCheckride,
  initialKind,
  sessionHours,
  instructors,
  aircraft,
}: {
  reference: string;
  hubHref: string;
  canPractical: boolean;
  canCheckride: boolean;
  initialKind: SessionKind;
  sessionHours: number;
  instructors: Instructor[];
  aircraft: SessionAircraft[];
}) {
  const t = useTranslations("Pages.Learning.practical.booking");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const today = useToday();
  const [kind, setKind] = useState<SessionKind>(initialKind);
  const [mode, setMode] = useState<SessionMode>("in_person");
  const [aircraftId, setAircraftId] = useState(
    aircraft.length === 1 ? String(aircraft[0].id) : "",
  );
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [instructorId, setInstructorId] = useState("");
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [reload, setReload] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inPerson = mode === "in_person";
  const ready = date && (!inPerson || aircraftId);
  const key = `${reference}|${kind}|${mode}|${inPerson ? aircraftId : ""}|${date}|${reload}`;

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    getSessionSlots(reference, {
      date,
      kind,
      mode,
      aircraftId: inPerson ? Number(aircraftId) : undefined,
    }).then((result) => {
      if (cancelled) return;
      setLoaded(
        result.ok
          ? { key, ok: true, data: result.data }
          : { key, ok: false, message: result.message },
      );
    });
    return () => {
      cancelled = true;
    };
    // `key` covers every input of the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = loaded?.key === key ? loaded : null;
  const slots = useMemo(
    () => (current?.ok ? current.data.slots : []),
    [current],
  );
  // The day's answer carries the real length; until then, the hub's for a
  // session and the usual hour for a checkride.
  const hours = current?.ok
    ? current.data.hours
    : kind === "checkride"
      ? 1
      : sessionHours;
  const slot = slots.find(
    (item) => item.time === time && item.status === "available",
  );
  const freeInstructors = slot
    ? instructors.filter((item) => slot.instructor_ids.includes(item.id))
    : [];
  // One instructor free: no choice to make.
  const instructor =
    freeInstructors.length === 1 ? String(freeInstructors[0].id) : instructorId;

  const changeInput = (reset: () => void) => {
    reset();
    setTime("");
    setInstructorId("");
    setError(null);
  };

  const submit = async () => {
    if (!slot || !instructor) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await bookSession(reference, {
        kind,
        mode,
        date,
        time: slot.time,
        instructorId: Number(instructor),
        aircraftId: inPerson ? Number(aircraftId) : undefined,
      });
      if (!result.ok) {
        setError(result.message);
        // Someone else may have taken it meanwhile.
        if (
          result.code === "slot_unavailable" ||
          result.code === "instructor_not_available"
        ) {
          setTime("");
          setReload((count) => count + 1);
        }
        return;
      }
      toast.success(t("done"));
      router.push(hubHref);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <DetailCard title={t("what")}>
        <div className="flex flex-col gap-5">
          {canPractical && canCheckride && (
            <div className="flex flex-col gap-2">
              <Label className="text-[13px] font-medium text-foreground-2">
                {t("kind")}
              </Label>
              <Tabs
                value={kind}
                onValueChange={(value) =>
                  changeInput(() => setKind(value as SessionKind))
                }
              >
                <TabsList>
                  <TabsTrigger value="practical">{t("practical")}</TabsTrigger>
                  <TabsTrigger value="checkride">{t("checkride")}</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label className="text-[13px] font-medium text-foreground-2">
              {t("mode")}
            </Label>
            <Tabs
              value={mode}
              onValueChange={(value) =>
                changeInput(() => setMode(value as SessionMode))
              }
            >
              <TabsList>
                <TabsTrigger value="in_person">{t("inPerson")}</TabsTrigger>
                <TabsTrigger value="online">{t("online")}</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {inPerson && (
            <div className="flex flex-col gap-2">
              <Label
                htmlFor="session-aircraft"
                className="text-[13px] font-medium text-foreground-2"
              >
                {t("aircraft")}
              </Label>
              <Select
                value={aircraftId}
                onValueChange={(value) =>
                  changeInput(() => setAircraftId(value))
                }
              >
                <SelectTrigger id="session-aircraft" className={selectClassName}>
                  <SelectValue placeholder={t("aircraftPlaceholder")} />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  className="rounded-[14px] border border-border bg-card"
                >
                  {aircraft.map((item) => (
                    <SelectItem
                      key={item.id}
                      value={String(item.id)}
                      className="py-2 text-[15px]"
                    >
                      {item.name[locale]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <p className="text-[13px] text-foreground-2">
            {t("length", { hours })}
          </p>
        </div>
      </DetailCard>

      <DetailCard title={t("when")}>
        <div className="flex flex-col gap-6">
          <BookingCalendar
            value={date}
            today={today}
            invalid={false}
            onChange={(next) => changeInput(() => setDate(next))}
          />

          {ready && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3
                  id="session-time-heading"
                  className="font-big-shoulders text-[24px] font-extrabold leading-tight"
                >
                  {t("time")}
                </h3>
                <p className="text-[14px] font-semibold text-primary">
                  {formatDate(format, date, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </p>
              </div>

              {!current ? (
                <div
                  role="status"
                  aria-label={t("loadingTimes")}
                  className="flex flex-wrap gap-2"
                >
                  {Array.from({ length: 8 }, (_, index) => (
                    <span
                      key={index}
                      className="h-14 w-22 animate-pulse rounded-[14px] bg-foreground/5"
                    />
                  ))}
                </div>
              ) : !current.ok ? (
                <div className="flex flex-col items-start gap-3 rounded-[14px] border border-border p-4 text-[14px] text-foreground-2">
                  <p role="alert">{current.message}</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setReload((count) => count + 1)}
                    className="cursor-pointer rounded-full"
                  >
                    <RotateCw className="size-4" aria-hidden="true" />
                    {t("retry")}
                  </Button>
                </div>
              ) : current.data.slots.length === 0 ? (
                <p
                  role="status"
                  className="rounded-[14px] border border-dashed border-border px-4 py-6 text-center text-[14px] text-foreground-2"
                >
                  {t("closed")}
                </p>
              ) : (
                <div
                  role="radiogroup"
                  aria-labelledby="session-time-heading"
                  className="flex flex-wrap gap-2"
                >
                  {current.data.slots.map((item) => {
                    const open = item.status === "available";
                    const selected = time === item.time;
                    const reason = open
                      ? undefined
                      : t(
                          `slotStatus.${
                            ["past", "outside_hours", "taken", "no_instructor"].includes(
                              item.status,
                            )
                              ? item.status
                              : "unavailable"
                          }` as never,
                        );
                    return (
                      <button
                        key={item.time}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={!open}
                        title={reason}
                        aria-label={reason && `${item.time}, ${reason}`}
                        onClick={() => {
                          setTime(item.time);
                          setInstructorId("");
                          setError(null);
                        }}
                        dir="ltr"
                        className={cn(
                          "h-14 w-22 cursor-pointer rounded-[14px] border text-[15px] font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55 disabled:cursor-not-allowed disabled:font-medium disabled:text-foreground-2/40 disabled:line-through",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-transparent hover:border-primary/60 disabled:hover:border-border",
                        )}
                      >
                        {item.time}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {slot && (
            <div className="flex flex-col gap-2">
              <Label
                htmlFor="session-instructor"
                className="text-[13px] font-medium text-foreground-2"
              >
                {t("instructor")}
              </Label>
              <Select value={instructor} onValueChange={setInstructorId}>
                <SelectTrigger
                  id="session-instructor"
                  className={selectClassName}
                >
                  <SelectValue placeholder={t("instructorPlaceholder")} />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  className="rounded-[14px] border border-border bg-card"
                >
                  {freeInstructors.map((item) => (
                    <SelectItem
                      key={item.id}
                      value={String(item.id)}
                      className="py-2 text-[15px]"
                    >
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </DetailCard>

      <FormError message={error} />

      <SubmitBtn
        type="button"
        onClick={submit}
        disabled={!slot || !instructor}
        loading={submitting}
        loadingLabel={t("booking")}
        className="h-12 w-fit rounded-xl px-8 text-[15px] font-semibold"
      >
        {kind === "checkride" ? t("bookCheckride") : t("book")}
      </SubmitBtn>
    </div>
  );
}
