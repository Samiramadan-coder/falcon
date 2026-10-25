import Image from "next/image";
import { getTranslations } from "next-intl/server";
import storyImage from "@/public/images/about-story.png";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";

const paragraphs = ["start", "today", "aim"] as const;

export default async function AboutStory() {
  const t = await getTranslations();

  return (
    <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <motion.div {...fadeUp()} className="flex min-w-0 flex-col gap-6">
        <h2 className="text-balance font-big-shoulders text-[44px] font-extrabold leading-[0.95] md:text-[72px] rtl:leading-[1.15] rtl:md:text-[60px]">
          {t("Pages.About.story.title")}
        </h2>

        <div className="flex flex-col gap-4">
          {paragraphs.map((key) => (
            <p
              key={key}
              className="text-pretty text-[19px] leading-relaxed text-foreground-2"
            >
              {t(`Pages.About.story.paragraphs.${key}`)}
            </p>
          ))}
        </div>
      </motion.div>

      <motion.div
        {...fadeUp(0.15)}
        className="relative aspect-4/3 overflow-hidden rounded-[28px] border border-border"
      >
        <Image
          src={storyImage}
          alt={t("Pages.About.story.imageAlt")}
          fill
          sizes="(min-width: 1024px) 640px, 100vw"
          placeholder="blur"
          className="object-cover"
        />
      </motion.div>
    </section>
  );
}
