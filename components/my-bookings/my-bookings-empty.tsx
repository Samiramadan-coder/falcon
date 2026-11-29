import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const actions = [
  { key: "flight", href: "/fleet", primary: true },
  { key: "course", href: "/academy", primary: false },
  { key: "trial", href: "/trial-flights", primary: false },
] as const;

export default async function MyBookingsEmpty() {
  const t = await getTranslations("Pages.MyBookings.empty");

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-14 text-center">
      <h2 className="font-big-shoulders text-2xl font-extrabold">
        {t("title")}
      </h2>
      <p className="max-w-140 text-pretty text-foreground-2">
        {t("description")}
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-3.5">
        {actions.map(({ key, href, primary }) => (
          <Link
            key={key}
            href={href}
            className={cn(
              buttonVariants({ variant: primary ? "default" : "outline" }),
              "h-13 rounded-xl px-7.5 font-semibold",
              !primary &&
                "border-primary bg-transparent text-primary hover:bg-primary/10 hover:text-primary dark:border-primary dark:bg-transparent",
            )}
          >
            {t(`actions.${key}`)}
          </Link>
        ))}
      </div>
    </div>
  );
}
