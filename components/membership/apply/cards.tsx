import { EditButton } from "./fields";
import { useTranslations } from "next-intl";
import { cn, formatAmount } from "@/lib/utils";
import { membershipApplicationSteps } from "@/lib/validations/membership";
import { cardClassName, cardTitleClassName, type Values } from "./shared";
import { suggestPathway, membershipPathways } from "@/constants/membership";

export function StepBar({ current }: { current: number }) {
  const t = useTranslations("Pages.Membership.application.steps");
  const total = membershipApplicationSteps.length;

  return (
    <div className="flex flex-col gap-2.5">
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current + 1}
        className="h-1 overflow-hidden rounded-full bg-border"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${((current + 1) / total) * 100}%` }}
        />
      </div>
      <ol className="flex justify-between gap-2">
        {membershipApplicationSteps.map((step, position) => (
          <li
            key={step}
            aria-current={position === current ? "step" : undefined}
            className={cn(
              "text-[13px]",
              position === current && "font-bold text-foreground",
              position < current && "text-foreground",
              position > current && "text-foreground-2",
            )}
          >
            {position + 1}. {t(step)}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function PathwayCard({
  hasLicence,
  types,
  fee,
  className,
  action,
}: {
  hasLicence: boolean;
  types: Values["licenceTypes"];
  fee: string;
  className?: string;
  action?: React.ReactNode;
}) {
  const t = useTranslations("Pages.Membership");
  const key = suggestPathway(hasLicence, types);
  const pathway = membershipPathways.find((item) => item.key === key)!;

  return (
    <section
      aria-live="polite"
      className={cn(cardClassName, "gap-2 border-primary/70", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-bold text-primary">
          {t("application.pathway.title")}
        </h2>
        {action}
      </div>
      <p className="font-big-shoulders text-[26px] font-extrabold leading-tight rtl:leading-[1.3]">
        {t(`pathways.items.${key}.name`)}
      </p>
      <p className="text-[15px] font-bold text-primary">
        {t("price", { amount: formatAmount(pathway.priceAed) })}
      </p>
      <p className="text-[13px] leading-relaxed text-foreground-2">
        {t("application.pathway.note", { fee })}
      </p>
    </section>
  );
}

export function ReviewCard({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
}) {
  const t = useTranslations("Pages.Membership.application.review");
  return (
    <section className={cardClassName}>
      <div className="flex items-center justify-between gap-2">
        <h2 className={cardTitleClassName}>{title}</h2>
        {onEdit && <EditButton onClick={onEdit} label={t("edit")} />}
      </div>
      {children}
    </section>
  );
}

export function ReviewRows({
  rows,
}: {
  rows: { label: string; value: string }[];
}) {
  return (
    <dl className="flex flex-col gap-2.5">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4 text-[13px]">
          <dt className="text-foreground-2">{label}</dt>
          <dd className="text-end font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AmountRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={cn("text-[14px]", strong && "font-bold")}>{label}</span>
      <span
        className={cn(
          "shrink-0",
          strong
            ? "font-big-shoulders text-[26px] font-extrabold text-primary"
            : "text-[15px] font-bold",
        )}
      >
        {value}
      </span>
    </div>
  );
}
