import { formatAmount } from "@/lib/utils";
import { getTranslations } from "next-intl/server";
import MembershipSection from "./membership-section";
import { membershipPathways } from "@/constants/membership";
import { getBusinessSettings } from "@/lib/business-settings";
import { toAed } from "@/lib/business-settings-shared";

const cellClassName = "px-4.5 py-4 text-[14px] leading-normal";

export default async function MembershipPathways() {
  const [t, settings] = await Promise.all([
    getTranslations(),
    getBusinessSettings(),
  ]);
  const price = (amount: number) =>
    t("Pages.Membership.price", { amount: formatAmount(amount) });

  return (
    <MembershipSection
      title={t("Pages.Membership.pathways.title")}
      intro={t("Pages.Membership.pathways.intro", {
        fee: price(toAed(settings.membership.application_fee)),
      })}
    >
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-130 border-collapse text-start">
          <thead>
            <tr className="bg-card">
              {(["pathway", "who", "price"] as const).map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-4.5 py-3.5 text-start text-[14px] font-semibold text-primary"
                >
                  {t(`Pages.Membership.pathways.columns.${column}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {membershipPathways.map(({ key, priceAed }) => (
              <tr key={key} className="border-t border-border">
                <th
                  scope="row"
                  className={`${cellClassName} text-start font-semibold`}
                >
                  {t(`Pages.Membership.pathways.items.${key}.name`)}
                </th>
                <td className={`${cellClassName} font-light text-foreground-2`}>
                  {t(`Pages.Membership.pathways.items.${key}.who`)}
                </td>
                <td
                  className={`${cellClassName} whitespace-nowrap font-semibold text-primary`}
                >
                  {price(priceAed)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MembershipSection>
  );
}
