import { fadeUp } from "@/lib/motion";
import type { LucideIcon } from "lucide-react";
import * as motion from "motion/react-client";

export type DetailStat = { icon: LucideIcon; label: string; value: string };

// The grid of icon tiles under a detail page's description.
export default function DetailStats({ stats }: { stats: DetailStat[] }) {
  return (
    <motion.dl
      {...fadeUp()}
      className="grid grid-cols-2 gap-3 min-[560px]:grid-cols-3"
    >
      {stats.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex flex-col rounded-[20px] border border-border bg-card p-4"
        >
          <Icon
            className="mb-3 size-5 text-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {/* The label comes first for screen readers, last on screen. */}
          <dt className="order-last mt-1 text-[14px] text-foreground-2">
            {label}
          </dt>
          <dd className="text-[16px] font-semibold">{value}</dd>
        </div>
      ))}
    </motion.dl>
  );
}
