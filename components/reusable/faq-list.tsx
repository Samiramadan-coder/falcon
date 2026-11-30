import { Plus } from "lucide-react";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Faq } from "@/types/faqs";

// The questions as an accordion, each answer opening under its question.
// "lined" sits between rules (large FAQ sections); "cards" boxes each
// question (compact pages such as membership).
export default function FaqList({
  items,
  variant = "lined",
}: {
  items: Faq[];
  variant?: "lined" | "cards";
}) {
  const cards = variant === "cards";

  return (
    <div className={cn("flex flex-col", cards && "gap-2.5")}>
      {items.map((item, index) => (
        <motion.div
          key={item.id}
          {...fadeUp(index * 0.08)}
          className={cn(
            cards
              ? "rounded-2xl border border-border bg-card px-4.5 py-4"
              : "border-b border-border first:border-t",
          )}
        >
          <details className="group">
            <summary
              className={cn(
                "flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden",
                cards
                  ? "gap-4 text-[15px] font-semibold leading-normal"
                  : "min-h-16 gap-6 py-4 text-[19px] font-bold",
              )}
            >
              <span className="text-pretty">{item.question}</span>
              <Plus
                aria-hidden="true"
                className={cn(
                  "shrink-0 text-primary transition-transform group-open:rotate-45",
                  cards ? "size-4.5" : "size-5.5",
                )}
              />
            </summary>

            <p
              className={cn(
                "text-pretty whitespace-pre-line text-foreground-2",
                cards
                  ? "mt-2.5 text-[14px] font-light leading-relaxed"
                  : "pb-6 text-[17px] leading-relaxed",
              )}
            >
              {item.answer}
            </p>
          </details>
        </motion.div>
      ))}
    </div>
  );
}
