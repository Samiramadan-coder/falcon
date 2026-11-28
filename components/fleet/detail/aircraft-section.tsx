import { fadeUp } from "@/lib/motion";
import * as motion from "motion/react-client";

// A titled block in the aircraft page's main column.
export default function AircraftSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section {...fadeUp()}>
      <h2 className="mb-4 font-big-shoulders text-[26px] font-extrabold leading-tight">
        {title}
      </h2>
      {children}
    </motion.section>
  );
}
