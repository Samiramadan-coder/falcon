// A titled card of the business forms (package builder and checkout).
export default function SectionCard({
  id,
  title,
  description,
  action,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  // Beside the title, e.g. an edit button.
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-5 rounded-[28px] border border-border bg-card p-6 md:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h2 id={id} className="text-[20px] font-bold">
            {title}
          </h2>
          {description && (
            <p className="text-[14px] text-foreground-2">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
