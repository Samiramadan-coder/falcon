import { cn } from "cn";

// Exported for elements that must carry the card look themselves, e.g. a
// <dl> group that can't nest an extra wrapper.
export const panelCardClassName =
  "overflow-hidden rounded-[26px] border border-border bg-card p-6 md:rounded-[28px] md:p-10";

export default function PanelCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn(panelCardClassName, className)}>{children}</div>;
}
