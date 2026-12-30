"use client";

import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";
import { getDirection } from "@/i18n/routing";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// The tabs over a list the server renders for the tab in the URL. `pending`
// dims the old list while the new one loads.
export default function PageTabs<T extends string>({
  label,
  tabs,
  tabLabel,
  value,
  onChange,
  pending,
  children,
}: {
  label: string;
  tabs: readonly T[];
  tabLabel: (tab: T) => string;
  value: T;
  onChange: (tab: T) => void;
  pending: boolean;
  children: React.ReactNode;
}) {
  const locale = useLocale();

  return (
    <Tabs
      value={value}
      onValueChange={(next) => onChange(next as T)}
      dir={getDirection(locale)}
      className="gap-6"
    >
      <div className="max-w-full overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
        <TabsList
          aria-label={label}
          className="gap-1 rounded-2xl border border-border bg-transparent p-1 group-data-horizontal/tabs:h-auto"
        >
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="flex-none cursor-pointer rounded-2xl px-5.5 py-2.5 text-[14px] font-semibold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
            >
              {tabLabel(tab)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <TabsContent
        value={value}
        aria-busy={pending}
        className={cn(
          "text-base transition-opacity",
          pending && "pointer-events-none opacity-50",
        )}
      >
        {children}
      </TabsContent>
    </Tabs>
  );
}
