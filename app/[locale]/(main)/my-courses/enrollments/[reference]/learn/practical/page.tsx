import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getInstructors, getLearning, getSessions } from "@/lib/learning";
import { learnHref } from "@/constants/academy";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import {
  ActionPanel,
  BackLink,
  DetailCard,
} from "@/components/my-courses/detail-card";
import SessionBooking from "@/components/learning/session-booking";
import SessionsList from "@/components/learning/sessions-list";
import type { SessionKind } from "@/types/learning";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Learning.practical");

  return { title: t("metaTitle") };
}

const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

// Booking a practical session or the checkride, and the sessions so far.
// What can be booked comes from the hub (practical.can_book,
// checkride.can_book); the API checks again. ?kind=checkride opens on the
// checkride.
export default async function PracticalPage({
  params,
  searchParams,
}: PageProps<"/[locale]/my-courses/enrollments/[reference]/learn/practical">) {
  const { reference: rawReference } = await params;
  const reference = decodeURIComponent(rawReference);
  const requested = one((await searchParams).kind);
  const [t, learning, sessions] = await Promise.all([
    getTranslations("Pages.Learning.practical"),
    getLearning(reference),
    getSessions(reference),
  ]);

  const canPractical = learning.practical.can_book;
  const canCheckride = learning.checkride.can_book;
  const canBook = canPractical || canCheckride;
  const { instructors, aircraft } = canBook
    ? await getInstructors(reference)
    : { instructors: [], aircraft: [] };
  const initialKind: SessionKind =
    requested === "checkride" && canCheckride
      ? "checkride"
      : canPractical
        ? "practical"
        : "checkride";
  const hasBooked = sessions.some((session) => session.status === "booked");

  return (
    <Container className={accountPageClassName}>
      <div className="flex flex-col gap-6">
        <BackLink href={learnHref(reference)} label={t("back")} />
        <h1 className="font-big-shoulders text-[clamp(32px,6vw,44px)] font-extrabold leading-tight">
          {t("title")}
        </h1>

        {hasBooked ? (
          <ActionPanel tone="info">
            <p className="text-[14px]">{t("alreadyBooked")}</p>
          </ActionPanel>
        ) : canBook ? (
          <SessionBooking
            reference={reference}
            hubHref={learnHref(reference)}
            canPractical={canPractical}
            canCheckride={canCheckride}
            initialKind={initialKind}
            sessionHours={learning.practical.session_hours}
            instructors={instructors}
            aircraft={aircraft}
          />
        ) : (
          <ActionPanel tone="info">
            <p className="text-[14px]">
              {learning.blocked
                ? t("blocked")
                : !learning.practical.unlocked
                  ? t("theoryFirst")
                  : t("nothingToBook")}
            </p>
          </ActionPanel>
        )}

        {sessions.length > 0 && (
          <DetailCard title={t("mySessions")}>
            <SessionsList reference={reference} sessions={sessions} />
          </DetailCard>
        )}
      </div>
    </Container>
  );
}
