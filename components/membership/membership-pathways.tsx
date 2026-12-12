import { formatAmount } from "@/lib/utils";
import { getTranslations } from "next-intl/server";
import { cn } from "cn";
import MembershipSection from "./membership-section";
import { membershipPathways } from "@/constants/membership";
import { getBusinessSettings } from "@/lib/business-settings";
import { toAed } from "@/lib/business-settings-shared";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const cellClassName =
  "h-auto px-4.5 py-4 text-start text-[14px] leading-normal";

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
      <div className="overflow-hidden rounded-2xl border border-border">
        <Table className="min-w-130">
          <TableHeader>
            <TableRow className="bg-card hover:bg-card">
              {(["pathway", "who", "price"] as const).map((column) => (
                <TableHead
                  key={column}
                  scope="col"
                  className="h-auto px-4.5 py-3.5 text-start text-[14px] font-semibold text-primary"
                >
                  {t(`Pages.Membership.pathways.columns.${column}`)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {membershipPathways.map(({ key, priceAed }) => (
              <TableRow key={key} className="hover:bg-transparent">
                <TableHead
                  scope="row"
                  className={cn(cellClassName, "font-semibold whitespace-normal")}
                >
                  {t(`Pages.Membership.pathways.items.${key}.name`)}
                </TableHead>
                <TableCell
                  className={cn(
                    cellClassName,
                    "font-light whitespace-normal text-foreground-2",
                  )}
                >
                  {t(`Pages.Membership.pathways.items.${key}.who`)}
                </TableCell>
                <TableCell
                  className={cn(cellClassName, "font-semibold text-primary")}
                >
                  {price(priceAed)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </MembershipSection>
  );
}
