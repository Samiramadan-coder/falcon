import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { getFeatures } from "@/lib/site-config";

const actions = [
  { key: "flight", href: "/fleet" },
  { key: "course", href: "/academy" },
  { key: "trial", href: "/trial-flights" },
] as const;

export default async function MyBookingsEmpty() {
  const [t, { onlyOn }] = await Promise.all([
    getTranslations("Pages.MyBookings.empty"),
    getFeatures(),
  ]);
  // Only the ones still open; the first left is the filled one.
  const shown = onlyOn(actions);

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-14 text-center">
      <h2 className="font-big-shoulders text-2xl font-extrabold">
        {t("title")}
      </h2>
      <p className="max-w-140 text-pretty text-foreground-2">
        {t("description")}
      </p>

      {shown.length > 0 && (
        <div className="mt-4 flex flex-wrap justify-center gap-3.5">
          {shown.map(({ key, href }, index) => {
            const primary = index === 0;
            return (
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
            );
          })}
        </div>
      )}
    </div>
  );
}
