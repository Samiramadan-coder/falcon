import { Plane } from "lucide-react";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";

// The dark club card on the home page's membership section: a sample for
// visitors, the member's own card, or their application's status.
export default function MembershipCard({
  title,
  name,
  badge,
  children,
  sample,
}: {
  title: string;
  name?: string;
  // A small pill beside the title, e.g. "Under review".
  badge?: string;
  children: React.ReactNode;
  // A sample is decoration; a real card is information for screen readers.
  sample?: boolean;
}) {
  return (
    <motion.div
      {...fadeUp(0.15)}
      aria-hidden={sample ? "true" : undefined}
      className="w-full max-w-160 justify-self-center lg:max-w-none"
    >
      <div className="relative flex aspect-[1.6/1] w-full flex-col justify-between overflow-hidden rounded-[26px] border border-primary/40 bg-[radial-gradient(120%_140%_at_100%_0%,#2c4a7c_0%,#13284b_55%,#0b1830_100%)] p-5 shadow-[0_32px_64px_rgba(20,36,58,0.4)] md:p-8">
        <Plane
          aria-hidden="true"
          className="absolute -end-6 -top-6 size-48 rotate-45 text-primary/10 rtl:-rotate-45"
          strokeWidth={1}
        />
        <div className="relative flex flex-wrap items-start justify-between gap-2">
          <p className="font-big-shoulders text-[20px] font-semibold leading-tight text-primary md:text-[26px] rtl:leading-[1.3]">
            {title}
          </p>
          {badge && (
            <span className="rounded-full border border-primary/60 px-3 py-1 text-[13px] font-semibold text-primary">
              {badge}
            </span>
          )}
        </div>
        <div className="relative flex flex-col gap-1">
          {name && (
            <p className="font-big-shoulders text-[24px] font-semibold leading-tight text-foreground md:text-[32px] rtl:leading-[1.3]">
              {name}
            </p>
          )}
          <div className="text-[13px] leading-relaxed text-foreground-2">
            {children}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
