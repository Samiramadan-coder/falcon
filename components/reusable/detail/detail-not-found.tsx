import { Plane } from "lucide-react";
import PillLink from "@/components/reusable/pill-link";

// Body of a detail route's not-found.tsx: the API has nothing for the slug.
export default function DetailNotFound({
  title,
  description,
  href,
  label,
}: {
  title: string;
  description: string;
  // Back to the list page.
  href: string;
  label: string;
}) {
  return (
    <div className="mx-auto mt-21.25 flex max-w-md flex-col items-center gap-4 px-5 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
        <Plane className="size-7" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h1 className="font-big-shoulders text-[clamp(26px,5vw,32px)] font-extrabold">
        {title}
      </h1>
      <p className="text-foreground-2">{description}</p>
      <PillLink href={href} className="mt-2">
        {label}
      </PillLink>
    </div>
  );
}
