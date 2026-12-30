import Image from "next/image";
import * as motion from "motion/react-client";
import { GraduationCap } from "lucide-react";
import { rise } from "@/lib/motion";

// The photo with the category badge and the title over its fading bottom.
export default function CourseHero({
  title,
  category,
  image,
}: {
  title: string;
  category: string;
  // The cover from the API; most courses have none yet.
  image?: string;
}) {
  return (
    <div className="relative flex h-85 items-center justify-center bg-card">
      {image ? (
        <Image
          src={image}
          alt={title}
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      ) : (
        <GraduationCap
          className="size-20 text-foreground-2/30"
          strokeWidth={1}
          aria-hidden="true"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-background/15 to-background"
      />

      <motion.div
        {...rise(0.1)}
        className="absolute inset-x-5 bottom-7 mx-auto max-w-340 sm:inset-x-8 md:max-xl:inset-x-14"
      >
        <span className="mb-3.5 inline-block rounded-2xl border border-primary/40 bg-primary/14 px-3.5 py-1.25 text-[14px] font-semibold text-primary">
          {category}
        </span>
        <h1 className="font-big-shoulders text-[clamp(40px,8vw,56px)] font-extrabold leading-[1.05] text-foreground rtl:leading-tight">
          {title}
        </h1>
      </motion.div>
    </div>
  );
}
