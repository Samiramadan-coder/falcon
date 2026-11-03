import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronIcon, LanguageIcon } from "./account-icons";
import { accountMenu, type AccountMenuItem } from "@/constants/profile";

const cardClassName =
  "flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-colors";

const iconClassName =
  "flex size-10.5 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary";

async function MenuCard({ item }: { item: AccountMenuItem }) {
  const t = await getTranslations("Pages.Profile.items");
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
        <span className="mt-0.5 block text-sm text-muted">
          {t(`${item.key}.description`)}
        </span>
      </span>
      <span className="text-muted">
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
  const t = await getTranslations("Pages.Profile");
  const locale = await getLocale();

  return (
    <div className={cardClassName}>
      <span className={iconClassName}>
        <LanguageIcon />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{t("language")}</span>
        <span className="mt-2 flex gap-2">
          {(
            [
              ["en", "English"],
              ["ar", "العربية"],
            ] as const
          ).map(([code, label]) => (
            <Link
              key={code}
              href="/profile"
              locale={code}
              lang={code}
              aria-current={code === locale ? "true" : undefined}
              className={cn(
                "rounded-2xl border px-3.5 py-1.5 text-sm font-semibold",
                code === locale
                  ? "border-primary/50 bg-primary/12 text-primary"
                  : "border-border text-muted",
              )}
            >
              {label}
            </Link>
          ))}
        </span>
      </span>
    </div>
  );
}

export default function AccountMenu() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3.5">
      {accountMenu.map((item) => (
        <MenuCard key={item.key} item={item} />
      ))}
      <LanguageCard />
    </div>
  );
}
