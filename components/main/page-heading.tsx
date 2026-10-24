// Placeholder top section for pages whose content hasn't been built yet.
// The top padding clears the fixed header (h-19).
export default function PageHeading({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-332 px-5 pt-[calc(--spacing(19)+4rem)] pb-24">
      <h1 className="font-big-shoulders text-5xl leading-none font-extrabold sm:text-7xl rtl:leading-[1.2]">
        {title}
      </h1>
    </section>
  );
}
