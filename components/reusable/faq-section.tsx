import { Plus } from "lucide-react";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";

export default function FaqSection({
  title,
  items,
}: {
  title: string;
  items: { id: string; question: string; answer: string }[];
}) {
  return (
    <section className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
      <motion.div {...fadeUp()}>
        <h2 className="font-big-shoulders text-balance text-[44px] font-extrabold leading-[0.95] md:text-[64px] rtl:leading-[1.15] rtl:md:text-[52px]">
          {title}
        </h2>
      </motion.div>

      <div className="flex flex-col">
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            {...fadeUp(index * 0.08)}
            className="border-b border-border first:border-t"
          >
            <details className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[19px] font-bold [&::-webkit-details-marker]:hidden">
                <span className="text-pretty">{item.question}</span>
                <Plus
                  aria-hidden="true"
                  className="size-5.5 shrink-0 text-primary transition-transform group-open:rotate-45"
                />
              </summary>

              <p className="text-pretty pb-6 text-[17px] leading-relaxed text-foreground-2">
                {item.answer}
              </p>
            </details>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
