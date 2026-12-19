// A titled card of the business forms (package builder and checkout).
export default function SectionCard({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-5 rounded-[28px] border border-border bg-card p-6 md:p-8"
    >
      <div className="flex flex-col gap-1.5">
        <h2 id={id} className="text-[22px] font-bold">
          {title}
        </h2>
        {description && (
          <p className="text-[14px] text-foreground-2">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
