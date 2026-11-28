import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getFeatureCheck } from "@/lib/site-config";
import { Link } from "@/i18n/navigation";
import { aboutOffers } from "@/constants/about";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import SectionHeading from "@/components/reusable/section-heading";

export default async function AboutOffers() {
  const [t, enabled] = await Promise.all([
    getTranslations(),
    getFeatureCheck(),
  ]);
  const offers = aboutOffers.filter(({ feature }) => enabled(feature));
  if (offers.length === 0) return null;

  return (
    <section>
      <SectionHeading
        title={t("Pages.About.offers.title")}
        description={t("Pages.About.offers.description")}
      />

      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-14 lg:grid-cols-4">
        {offers.map(({ key, href, image }, index) => (
          <li key={key}>
            <motion.div {...fadeUp(index * 0.1)} className="h-full">
              <Link
                href={href}
                className="group relative flex h-90 flex-col justify-end overflow-hidden rounded-[26px] border border-border md:h-110"
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
                  placeholder="blur"
                  className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-background/95 via-background/40 to-transparent"
                />

                <div className="relative flex flex-col gap-2 p-6">
                  <h3 className="font-big-shoulders text-[36px] font-extrabold leading-none rtl:leading-[1.2]">
                    {t(`Pages.About.offers.items.${key}.title`)}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-foreground-2">
                    {t(`Pages.About.offers.items.${key}.description`)}
                  </p>
                </div>
              </Link>
            </motion.div>
          </li>
        ))}
      </ul>
    </section>
  );
}
