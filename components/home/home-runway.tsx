"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";
import { useFeatures } from "@/components/reusable/site-config-provider";
import { runwaySteps } from "@/constants/home";
import runway from "@/public/images/hz-runway.jpg";
import sidePlane from "@/public/images/efa-a32-side.png";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export type RunwayStep = { title: string; body: string };

// Where each sign stands along the runway, as a share of the panel width from
// its start (the right in Arabic):
// our hand-placed spots for four steps, otherwise spread evenly between them.
function signPositions(count: number) {
  if (count === runwaySteps.length) {
    return runwaySteps.map(({ left }) => parseFloat(left) / 100);
  }
  const first = 0.14;
  const last = 0.86;
  return Array.from({ length: count }, (_, i) =>
    count === 1 ? 0.5 : first + ((last - first) * i) / (count - 1),
  );
}

// The four booking steps as signs along a runway. While the tall section
// scrolls past, the panel stays pinned and the aircraft taxis across with the
// scroll, lighting each sign as it passes and lifting off after the halfway
// point. In Arabic the whole scene is mirrored, so it runs right to left.
// Visitors who prefer reduced motion get a static panel.
// `title` and `steps` come from the dashboard's how_it_works section;
// without them it shows ours, which mention the check-in time.
export default function HomeRunway({
  title,
  steps: dashboardSteps,
  checkInMinutes,
}: {
  title?: string;
  steps?: RunwayStep[];
  checkInMinutes: number;
}) {
  const t = useTranslations();
  const card = useFeatures().isFeatureOn("cardPayments") ? "yes" : "no";
  const steps: RunwayStep[] = dashboardSteps?.length
    ? dashboardSteps
    : runwaySteps.map(({ key }) => ({
        title: t(`Pages.Home.runway.steps.${key}.title`),
        // Only the qr step uses minutes and only pay uses card; next-intl
        // ignores the rest.
        body: t(`Pages.Home.runway.steps.${key}.description`, {
          minutes: checkInMinutes,
          card,
        }),
      }));
  const positions = signPositions(steps.length);
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const [passed, setPassed] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Distances depend on the rendered panel and plane sizes, so they are
  // measured on every frame rather than fixed in CSS.
  const size = () => ({
    panelWidth: panelRef.current?.offsetWidth ?? 0,
    panelHeight: panelRef.current?.offsetHeight ?? 0,
    planeWidth: planeRef.current?.offsetWidth ?? 0,
  });
  const travel = (progress: number) => {
    const { panelWidth, planeWidth } = size();
    return progress * (panelWidth + planeWidth) - planeWidth;
  };
  const lift = (progress: number) =>
    progress > 0.5
      ? Math.pow((progress - 0.5) / 0.5, 1.6) * size().panelHeight * 0.62
      : 0;

  const x = useTransform(scrollYProgress, (p) =>
    panelRef.current ? `${travel(p)}px` : "-110%",
  );
  const y = useTransform(scrollYProgress, (p) => `${-lift(p)}px`);
  const rotate = useTransform(
    scrollYProgress,
    (p) => -12 * clamp((p - 0.46) / 0.14),
  );
  const shadowOpacity = useTransform(
    scrollYProgress,
    (p) => 1 - clamp(lift(p) / (0.2 * (size().panelHeight || 1))),
  );

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const { panelWidth, planeWidth } = size();
    const noseAt = travel(p) + planeWidth / 2;
    const count = positions.filter((at) => noseAt >= at * panelWidth).length;
    setPassed((current) => (current === count ? current : count));
  });

  const lit = reduceMotion ? steps.length : passed;
  const captionIndex = reduceMotion
    ? 0
    : Math.min(steps.length - 1, Math.max(0, passed - 1));
  const parked = { left: "50%", translateX: "-50%" };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="home-runway-title"
      className={cn("relative", !reduceMotion && "h-[320vh]")}
    >
      <div
        className={cn(
          "flex flex-col justify-center gap-5",
          reduceMotion
            ? "py-18 md:py-30"
            : "sticky top-0 h-svh pt-19 pb-24 md:pb-0",
        )}
      >
        <div className="flex w-full flex-col gap-5 [--panel-width:min(100%,calc((100svh-132px)*2.356))]">
          {/* Phones get the steps as a list above a shorter panel. */}
          <ol className="flex flex-col gap-2.5 px-5 md:hidden">
            {steps.map((step, index) => (
              <li key={index} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-md font-big-shoulders text-[16px] font-extrabold transition-colors duration-300",
                    index < lit
                      ? "bg-primary text-[#2b2f36]"
                      : "bg-card-2 text-foreground",
                  )}
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-big-shoulders text-[20px] font-semibold leading-tight">
                    <span className="sr-only">{index + 1}. </span>
                    {step.title}
                  </h3>
                  <p className="text-pretty text-[14px] leading-snug text-foreground-2">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          {/* On tablets it fills the screen above the caption; the photo is
              cropped at the sides, so heights on it stay in place. */}
          <div
            ref={panelRef}
            className="relative mx-auto min-h-55 w-full overflow-hidden @container-size md:aspect-[2.356] md:min-h-0 md:w-(--panel-width) tablet:aspect-auto tablet:h-[calc(100svh-150px)] tablet:w-full"
          >
            <Image
              src={runway}
              alt={t("Pages.Home.runway.imageAlt")}
              fill
              // Cropped on tablets, so it is drawn wider than the screen.
              sizes="(min-width: 768px) and (max-aspect-ratio: 3/2) 236vh, 100vw"
              placeholder="blur"
              className="object-cover md:object-fill tablet:object-cover rtl:-scale-x-100"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(13,24,40,0.55)_0%,rgba(13,24,40,0.15)_30%,transparent_45%)]"
            />

            <div className="absolute inset-x-5 top-5 flex flex-col gap-3 md:inset-e-auto md:inset-s-[3.5cqw] md:top-[3.5cqw] md:max-w-[38cqw] md:gap-2 tablet:inset-s-14 tablet:top-[min(5cqw,4cqh)] tablet:max-w-[64cqw] tablet:gap-4">
              <h2
                id="home-runway-title"
                className="text-balance font-big-shoulders text-[30px] font-extrabold leading-[0.9] [text-shadow:0_1px_8px_rgba(8,14,24,0.85)] md:text-[clamp(28px,3.6cqw,64px)] tablet:text-[clamp(36px,min(6.5cqw,8cqh),80px)] rtl:leading-[1.15] rtl:md:text-[clamp(26px,3.2cqw,56px)] rtl:tablet:text-[clamp(32px,min(5.6cqw,7cqh),68px)]"
              >
                {title ?? t("Pages.Home.runway.title")}
              </h2>
              {/* The current step's description, stacked in one grid cell so
                  the box keeps its size as the text changes. */}
              <div
                aria-live="polite"
                className="hidden w-fit max-w-[34cqw] rounded-xl bg-[rgba(10,18,32,0.55)] px-3 py-2 backdrop-blur-sm md:grid tablet:max-w-[56cqw] tablet:px-4 tablet:py-3"
              >
                {steps.map((step, index) => {
                  const current = index === captionIndex;

                  return (
                    <p
                      key={index}
                      aria-hidden={!current}
                      className={cn(
                        "col-start-1 row-start-1 text-pretty text-[clamp(12px,1.2cqw,17px)] leading-[1.35] text-foreground-2 tablet:text-[17px] transition-[opacity,translate] duration-250 ease-out motion-reduce:transition-none",
                        current
                          ? "translate-y-0 opacity-100"
                          : "translate-y-2 opacity-0",
                      )}
                    >
                      {step.body}
                    </p>
                  );
                })}
              </div>
            </div>

            {/* Signs follow the reading direction, like the plane. */}
            {steps.map((step, index) => {
              const on = index < lit;

              return (
                <div
                  key={index}
                  className="absolute bottom-[41%] hidden w-[21cqw] -translate-x-1/2 flex-col items-center md:flex rtl:translate-x-1/2"
                  style={{
                    insetInlineStart: `${(positions[index] * 100).toFixed(2)}%`,
                  }}
                >
                  <div
                    className={cn(
                      "flex items-center gap-[0.8cqw] rounded-[3px] border-[1.5px] bg-[#2b2f36] px-[0.9cqw] py-[0.6cqw] transition-[border-color,box-shadow] duration-300",
                      on
                        ? "border-primary shadow-[0_0_0_1px_var(--primary),0_0_28px_rgba(227,165,90,0.55)]"
                        : "border-foreground",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-[clamp(18px,2.1cqw,30px)] tablet:size-[clamp(22px,2.8cqw,32px)] shrink-0 items-center justify-center rounded-xs bg-primary font-big-shoulders text-[clamp(13px,1.5cqw,21px)] tablet:text-[clamp(16px,2cqw,22px)] font-extrabold leading-none text-[#2b2f36]"
                    >
                      {index + 1}
                    </span>
                    <h3 className="whitespace-nowrap font-big-shoulders text-[clamp(13px,1.6cqw,22px)] tablet:text-[clamp(16px,2.1cqw,24px)] font-bold leading-none">
                      <span className="sr-only">{index + 1}. </span>
                      {step.title}
                    </h3>
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-[12cqh] w-[clamp(3px,0.45cqw,6px)] bg-[#2b2f36]"
                  />
                </div>
              );
            })}

            {/* The motion inside is written left to right; Arabic mirrors it. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rtl:-scale-x-100"
            >
              {/* Ground shadow: follows the plane and fades as it climbs. */}
              <motion.div
                aria-hidden="true"
                style={
                  reduceMotion ? parked : { left: 0, x, opacity: shadowOpacity }
                }
                className="pointer-events-none absolute bottom-[calc(25.5%-2cqh)] h-[4cqh] w-[40%] md:w-[22%] tablet:bottom-[24.5%] tablet:h-[2.5cqh] tablet:w-[34%]"
              >
                <div className="absolute inset-x-[10%] inset-y-0 rounded-[50%] bg-[#2b2f36]/70 blur-md" />
              </motion.div>

              <motion.div
                ref={planeRef}
                aria-hidden="true"
                style={
                  reduceMotion
                    ? parked
                    : { left: 0, x, y, rotate, transformOrigin: "62% 96%" }
                }
                className="pointer-events-none absolute bottom-[25.5%] w-[40%] will-change-transform md:w-[22%] tablet:w-[34%]"
              >
                <Image
                  src={sidePlane}
                  alt=""
                  sizes="(min-width: 768px) 34vw, 40vw"
                  className="h-auto w-full"
                  style={{
                    filter:
                      "sepia(0.12) saturate(1.05) brightness(0.96) drop-shadow(0 6px 10px rgba(0,0,0,0.35))",
                  }}
                />
              </motion.div>
            </div>
          </div>

          <p className="mx-auto hidden w-full max-w-[60ch] text-center text-[17px] leading-snug text-foreground-2 md:block">
            {t("Pages.Home.runway.caption")}
          </p>
        </div>
      </div>
    </section>
  );
}
