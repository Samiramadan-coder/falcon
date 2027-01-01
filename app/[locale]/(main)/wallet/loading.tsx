import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import { accountPageClassName } from "@/components/reusable/account-list";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// The tabs, the balance card and the transactions card while the wallet loads.
export default function Loading() {
  const t = useTranslations("Pages.Wallet");

  return (
    <Container className={accountPageClassName}>
      <PageHeading
        title={t("title")}
        description={t("description")}
        descriptionClassName="text-[15px]"
      />

      <div className="mt-8 flex flex-col gap-5" aria-hidden="true">
        <div className={cn(blockClassName, "h-13 w-full rounded-full")} />
        {["h-52", "h-80"].map((height) => (
          <div
            key={height}
            className={cn(
              "flex flex-col gap-4 rounded-2xl border border-border bg-card p-6",
              height,
            )}
          >
            <div className={cn(blockClassName, "h-4 w-32")} />
            <div className={cn(blockClassName, "h-10 w-40")} />
          </div>
        ))}
      </div>
    </Container>
  );
}
