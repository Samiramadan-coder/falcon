import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import type { Faq } from "@/types/faqs";
import FaqList from "./faq-list";

// A titled FAQ block: the heading beside the questions on wide screens.
// Renders nothing without questions.
export default function FaqSection({
  title,
  items,
}: {
  title: string;
  items: Faq[];
}) {
  if (items.length === 0) return null;

  return (
    <section className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
      <motion.div {...fadeUp()}>
        <h2 className="font-big-shoulders text-balance text-[44px] font-extrabold leading-[0.95] md:text-[64px] rtl:leading-[1.15] rtl:md:text-[52px]">
          {title}
        </h2>
      </motion.div>

      <FaqList items={items} />
    </section>
  );
}
