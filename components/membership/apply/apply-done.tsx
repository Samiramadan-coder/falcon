import { cn } from "@/lib/utils";
import { cardClassName } from "./shared";
import { useTranslations } from "next-intl";
import { CircleCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useAed } from "./use-application-options";
import type { Membership } from "@/types/membership";

// Shown once the application is in, with the fee still due.
export default function ApplyDone({ membership }: { membership: Membership }) {
  const t = useTranslations("Pages.Membership.application.done");
  const aed = useAed();
  const due = membership.fee_due;

  return (
    <section
      className={cn(cardClassName, "items-center gap-3 py-10 text-center")}
    >
      <CircleCheck className="size-12 text-primary" aria-hidden="true" />
      <h2 className="font-big-shoulders text-[30px] font-extrabold leading-tight rtl:leading-[1.3]">
        {t("title")}
      </h2>
      <p className="max-w-sm text-[14px] leading-relaxed text-foreground-2">
        {due ? t("feeDue", { amount: aed(due.total / 100) }) : t("description")}
      </p>
      <Link
        href="/membership"
        className="mt-2 rounded-2xl bg-primary px-7 py-3.5 text-[14px] font-semibold text-primary-foreground transition-[filter] hover:brightness-110"
      >
        {t("back")}
      </Link>
    </section>
  );
}
