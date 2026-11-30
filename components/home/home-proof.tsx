import Image from "next/image";
import * as motion from "motion/react-client";
import { getLocale, getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { Link } from "@/i18n/navigation";
import { homeGallery, proofStats, testimonials } from "@/constants/home";
import type { Locale } from "@/i18n/routing";
import type { HomeSectionContent } from "@/lib/home-sections";
import { getFeatures } from "@/lib/site-config";

// Key facts, three short reviews and a strip of photos. The reviews go
// while reviews is off and the photos (they open the gallery) while the
// gallery is; the facts always stay, so the section is never empty.
export default async function HomeProof({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const [t, locale, { isFeatureOn, isHrefOn }] = await Promise.all([
    getTranslations(),
    getLocale() as Promise<Locale>,
    getFeatures(),
  ]);
  const showReviews = isFeatureOn("reviews");
  const showGallery = isHrefOn("/gallery");
  // The dashboard's stats replace ours when it sends any.
  const stats = section?.items.stats?.length
    ? section.items.stats.map(({ value, label }) => ({
        value,
        label: label[locale],
      }))
    : proofStats.map(({ key, value }) => ({
        value,
        label: t(`Pages.Home.proof.stats.${key}`),
      }));

  return (
    <section id="proof" className="flex scroll-mt-24 flex-col gap-14 md:gap-20">
      <dl
        className="grid grid-cols-2 border-t border-border md:grid-cols-(--stats)"
        style={
          {
            "--stats": `repeat(${stats.length}, minmax(0, 1fr))`,
          } as React.CSSProperties
        }
      >
        {stats.map(({ value, label }, index) => (
          <motion.div
            key={value + label}
            {...fadeUp(index * 0.1)}
            className="flex flex-col gap-2 py-6 pe-4 md:border-s md:border-border md:ps-6 md:first:border-s-0 md:first:ps-0"
          >
            {/* Value first visually, label first for screen readers. */}
            <dt className="order-2 text-pretty text-[14px] leading-relaxed text-foreground-2">
              {label}
            </dt>
            <dd
              dir="ltr"
              className="order-1 text-start font-big-shoulders text-[44px] font-extrabold leading-none text-primary md:text-[58px] rtl:text-end"
            >
              {value}
            </dd>
          </motion.div>
        ))}
      </dl>

      {showReviews && (
        <ul className="grid gap-8 md:grid-cols-3">
          {testimonials.map(({ key, flight }, index) => (
            <motion.li key={key} {...fadeUp(index * 0.1)}>
              <figure className="flex h-full flex-col gap-4 border-s-2 border-primary ps-6">
                <blockquote className="text-pretty text-[18px] leading-relaxed">
                  {t(`Pages.Home.proof.testimonials.${key}.quote`)}
                </blockquote>
                <figcaption className="mt-auto text-[14px] text-foreground-2/80">
                  {t("Pages.Home.proof.attribution", {
                    name: t(`Pages.Home.proof.testimonials.${key}.name`),
                    flight: t(`ScenicFlights.${flight}.name`),
                  })}
                </figcaption>
              </figure>
            </motion.li>
          ))}
        </ul>
      )}

      {showGallery && (
        <ul
          aria-label={t("Pages.Home.proof.galleryLabel")}
          className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-[2fr_1fr_1fr_1.4fr_1fr] md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {homeGallery.map(({ key, image }, index) => (
            <motion.li
              key={key}
              {...fadeUp(index * 0.06)}
              className="w-[72vw] max-w-80 shrink-0 snap-start md:w-auto md:max-w-none"
            >
              <Link
                href="/gallery"
                className="group relative block h-65 overflow-hidden rounded-[20px]"
              >
                <Image
                  src={image}
                  alt={t(`Pages.Home.proof.gallery.${key}`)}
                  fill
                  sizes="(min-width: 768px) 360px, 72vw"
                  placeholder="blur"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
                />
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  );
}
