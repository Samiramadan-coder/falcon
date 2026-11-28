// The dune rule before a section title, also used before "Part 1" labels.
export function CourseRule() {
  return <span aria-hidden="true" className="h-px w-6 shrink-0 bg-primary" />;
}

// A section title with the rule in front, e.g. "Requirements to join".
export default function CourseHeading({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-3.5">
      <CourseRule />
      <h2 className="font-big-shoulders text-[24px] font-extrabold text-foreground">
        {children}
      </h2>
    </div>
  );
}
