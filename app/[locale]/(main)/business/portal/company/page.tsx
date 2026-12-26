import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { readCallbackUrl, stripLocale } from "@/lib/auth-routes";
import { formatDate } from "@/lib/time";
import { getPortalOverview, getPortalTeam } from "@/lib/portal";
import { Badge } from "@/components/ui/badge";
import { AccountRow, Details } from "@/components/reusable/account-list";
import BackLink from "@/components/reusable/detail/back-link";
import CompanyForm from "@/components/business/company-form";
import SectionCard from "@/components/business/section-card";
import PortalShell from "@/components/business/portal/portal-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.ForBusiness.companyDetails");

  return { title: t("title"), robots: { index: false } };
}

async function Team() {
  const [t, format, team] = await Promise.all([
    getTranslations("Pages.ForBusiness.portal.team"),
    getFormatter(),
    getPortalTeam(),
  ]);

  return (
    <SectionCard id="company-team" title={t("title")} description={t("text")}>
      <ul className="flex flex-col gap-3">
        {team.map((member) => (
          <AccountRow
            key={member.user_id}
            title={
              member.is_me ? t("you", { name: member.name }) : member.name
            }
            details={
              <Details
                parts={[
                  <bdi key="email" dir="ltr" className="break-all">
                    {member.email}
                  </bdi>,
                  member.mobile && (
                    <bdi key="mobile" dir="ltr">
                      {member.mobile}
                    </bdi>
                  ),
                  member.joined_at &&
                    t("joined", {
                      date: formatDate(format, member.joined_at, {
                        dateStyle: "medium",
                      }),
                    }),
                ]}
              />
            }
            note={
              <Badge className="h-6 bg-primary/12 px-2.5 text-[13px] text-primary">
                {t(member.role === "owner" ? "owner" : "member")}
              </Badge>
            }
          />
        ))}
      </ul>
    </SectionCard>
  );
}

// The details on the company's invoices, and who is in its account.
// ?callbackUrl= brings the customer back to the checkout they came from.
export default async function PortalCompanyPage({
  searchParams,
}: PageProps<"/[locale]/business/portal/company">) {
  const [t, { callbackUrl }, overview] = await Promise.all([
    getTranslations("Pages.ForBusiness.companyDetails"),
    searchParams,
    getPortalOverview(),
  ]);
  const safeUrl = readCallbackUrl(callbackUrl);
  const returnTo = safeUrl && stripLocale(safeUrl);

  return (
    <PortalShell tab="company">
      <div className="flex flex-col gap-6">
        {returnTo && (
          <BackLink
            href={returnTo}
            label={t("back")}
            className="w-fit justify-start font-semibold"
          />
        )}
        {overview && (
          <SectionCard
            id="company-details"
            title={t("title")}
            description={t("description")}
          >
            <CompanyForm
              company={overview.company}
              canEdit={overview.role === "owner"}
              returnTo={returnTo}
            />
          </SectionCard>
        )}
        <Team />
      </div>
    </PortalShell>
  );
}
