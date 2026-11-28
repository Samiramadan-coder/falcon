import { CircleCheck } from "lucide-react";
import DetailSection from "./detail-section";

// A titled checklist; renders nothing when there are no items.
export default function DetailHighlights({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  if (items.length === 0) return null;

  return (
    <DetailSection title={title}>
      <ul className="flex flex-col gap-2.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <CircleCheck
              className="mt-1 size-5 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="text-[16px] leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </DetailSection>
  );
}
