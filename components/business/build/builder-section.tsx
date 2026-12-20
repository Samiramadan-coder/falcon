// A titled part of the package builder.
export default function BuilderSection({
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
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2
          id={id}
          className="font-big-shoulders text-[36px] font-extrabold leading-none text-hz-sand md:text-[42px] rtl:leading-[1.25]"
        >
          {title}
        </h2>
        {description && (
          <p className="text-[16px] text-foreground-2">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
