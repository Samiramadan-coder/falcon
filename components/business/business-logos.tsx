import { getTranslations } from "next-intl/server";

// TODO: swap the placeholder shapes for real client logos.
const LOGO_SLOTS = 5;

export default async function BusinessLogos() {
  const t = await getTranslations();

  return (
    <section className="flex flex-col gap-6 border-y border-border py-8 md:flex-row md:items-center md:gap-10">
      <p className="shrink-0 text-pretty text-[17px] font-bold md:max-w-55">
        {t("Pages.ForBusiness.logos.title")}
      </p>

      <ul
        aria-hidden="true"
        className="grid flex-1 grid-cols-3 gap-3 sm:grid-cols-5"
      >
        {Array.from({ length: LOGO_SLOTS }, (_, index) => (
          <li
            key={index}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl border border-border bg-card/60"
          >
            <span className="size-5 rounded-md bg-foreground-2/25" />
            <span className="h-2.5 w-10 rounded-full bg-foreground-2/25 sm:w-12" />
          </li>
        ))}
      </ul>
    </section>
  );
}
