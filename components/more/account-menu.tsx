import { unstable_rethrow } from "next/navigation";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "./language-switcher";
import { getTranslations } from "next-intl/server";
import { getFeatures } from "@/lib/site-config";
import { ChevronIcon, LanguageIcon } from "./account-icons";
import { getMyCompany } from "@/lib/corporate";
import { shouldPromoteMembership } from "@/lib/membership";
import {
  accountMenu,
  businessPortalMenuItem,
  membershipMenuItem,
  type AccountMenuItem,
} from "@/constants/profile";

const cardClassName =
  "flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-colors";

const iconClassName =
  "flex size-10.5 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary";

async function MenuCard({ item }: { item: AccountMenuItem }) {
  const t = await getTranslations("Pages.More.items");
  const Icon = item.icon;

  const content = (
    <>
      <span className={iconClassName}>
        <Icon />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">
          {t(`${item.key}.title`)}
        </span>
        <span className="mt-0.5 block text-sm text-muted-foreground">
          {t(`${item.key}.description`)}
        </span>
      </span>
      <span className="text-muted-foreground">
        <ChevronIcon />
      </span>
    </>
  );

  if (!item.href) return <div className={cardClassName}>{content}</div>;

  return (
    <Link
      href={item.href}
      className={cn(cardClassName, "hover:border-primary/50")}
    >
      {content}
    </Link>
  );
}

async function LanguageCard() {
  const t = await getTranslations("Pages.More");

  return (
    <div className={cardClassName}>
      <span className={iconClassName}>
        <LanguageIcon />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{t("language")}</span>
        <LanguageSwitcher className="mt-2" />
      </span>
    </div>
  );
}

export default async function AccountMenu() {
  const [{ isHrefOn }, promoteMembership, company] = await Promise.all([
    getFeatures(),
    shouldPromoteMembership(),
    // The menu must not fail with it; the card just stays hidden.
    getMyCompany().catch((error) => {
      unstable_rethrow(error);
      return null;
    }),
  ]);
  const items = [
    ...(promoteMembership ? [membershipMenuItem] : []),
    ...accountMenu.flatMap((item) =>
      company && item.key === "gifts" ? [item, businessPortalMenuItem] : [item],
    ),
  ];

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3.5">
      {items
        .filter((item) => !item.href || isHrefOn(item.href))
        .map((item) => (
          <MenuCard key={item.key} item={item} />
        ))}
      <LanguageCard />
    </div>
  );
}
