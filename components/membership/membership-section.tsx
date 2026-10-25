import { fadeUp } from "@/lib/motion";
import * as motion from "motion/react-client";

// Heading, optional intro and content for each block of the membership page.
export default function MembershipSection({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section {...fadeUp()} className="flex flex-col gap-4.5">
      <h2 className="font-big-shoulders text-[26px] font-extrabold">{title}</h2>
      {intro && (
        <p className="text-pretty text-[15px] font-light leading-relaxed text-foreground-2">
          {intro}
        </p>
      )}
      {children}
    </motion.section>
  );
}
