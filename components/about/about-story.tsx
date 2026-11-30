import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import storyImage from "@/public/images/about-story.png";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import { getOptionalContentPage } from "@/lib/pages";

const paragraphs = ["start", "today", "aim"] as const;

type StoryBlock = { key: string; title?: string; body: string };

// The story text comes from the dashboard's "about" page (GET
// /v1/pages/about): its title heads the section, then the intro and each
// section. Our copy is used while that page is missing, empty or the API is
// down.
export default async function AboutStory() {
  const [t, locale, page] = await Promise.all([
    getTranslations(),
    getLocale() as Promise<Locale>,
    getOptionalContentPage("about"),
  ]);

  const apiBlocks: StoryBlock[] = page
    ? [
        { key: "intro", body: page.intro?.[locale] ?? "" },
        ...page.sections.map((section) => ({
          key: section.key,
          title: section.title[locale] || undefined,
          body: section.body[locale] ?? "",
        })),
      ].filter((block) => block.body.trim())
    : [];

  const blocks: StoryBlock[] = apiBlocks.length
    ? apiBlocks
    : paragraphs.map((key) => ({
        key,
        body: t(`Pages.About.story.paragraphs.${key}`),
      }));

  return (
    <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <motion.div {...fadeUp()} className="flex min-w-0 flex-col gap-6">
        <h2 className="text-balance font-big-shoulders text-[44px] font-extrabold leading-[0.95] md:text-[72px] rtl:leading-[1.15] rtl:md:text-[60px]">
          {page?.title[locale] || t("Pages.About.story.title")}
        </h2>

        <div className="flex flex-col gap-4">
          {blocks.map((block) => (
            <div key={block.key} className="flex flex-col gap-2">
              {block.title && (
                <h3 className="font-big-shoulders text-[24px] font-extrabold">
                  {block.title}
                </h3>
              )}
              <p className="whitespace-pre-line text-pretty text-[19px] leading-relaxed text-foreground-2">
                {block.body}
              </p>
            </div>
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
