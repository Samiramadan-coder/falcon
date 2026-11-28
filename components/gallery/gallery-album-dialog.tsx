"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDirection } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from "@/components/ui/carousel";

export type GallerySlide = {
  id: number;
  url: string;
  // Already in the page's language; null when the photo has none.
  caption: string | null;
};

const roundButtonClassName =
  "size-11 cursor-pointer rounded-full border border-border bg-background/80 text-white hover:bg-card hover:text-white disabled:opacity-30 [&_svg]:size-5";

// The tile is the trigger; the album opens full screen as a carousel: one
// photo at a time, the album's category, location and date under it, then
// the photo's caption (or the album title when it has none).
export default function GalleryAlbumDialog({
  title,
  meta,
  slides,
  label,
  className,
  children,
}: {
  title: string;
  // e.g. ["Flight", "Al Ain", "Oct 15, 2026"].
  meta: string[];
  // Already sorted by sort_order.
  slides: GallerySlide[];
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  const t = useTranslations();
  const direction = getDirection(useLocale());
  const many = slides.length > 1;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" aria-label={label} className={className}>
          {children}
        </button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="inset-0 flex h-dvh w-screen max-w-none translate-0 flex-col justify-center rounded-none bg-background/95 p-0 ring-0 sm:max-w-none"
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">
          {meta.join(" · ")}
        </DialogDescription>

        <Carousel
          opts={{ direction, loop: many }}
          dir={direction}
          aria-label={t("Detail.gallery")}
          className="w-full"
        >
          <CarouselContent className="ml-0">
            {slides.map((slide, index) => (
              <CarouselItem
                key={slide.id}
                aria-label={t("Detail.image", { number: index + 1 })}
                className="flex flex-col items-center px-4 sm:px-20"
              >
                <Image
                  src={slide.url}
                  alt={slide.caption ?? title}
                  width={1600}
                  height={1600}
                  preload={index === 0}
                  sizes="(min-width: 640px) calc(100vw - 160px), 100vw"
                  className="h-auto max-h-[74dvh] w-auto max-w-full object-contain"
                />
                <p className="mt-6 flex flex-wrap items-center justify-center gap-x-3 text-center text-[14px] text-primary">
                  {meta.map((item, metaIndex) => (
                    <span key={metaIndex} className="flex items-center gap-3">
                      {metaIndex > 0 && (
                        <span aria-hidden="true" className="text-primary/50">
                          •
                        </span>
                      )}
                      {item}
                    </span>
                  ))}
                </p>
                <p className="mt-2.5 max-w-2xl text-center text-[15px] text-hz-sand">
                  {slide.caption ?? title}
                </p>
              </CarouselItem>
            ))}
          </CarouselContent>

          {many && <CarouselArrows />}
        </Carousel>

        <DialogClose asChild>
          <Button
            variant="ghost"
            aria-label={t("Pages.Gallery.viewer.close")}
            className={cn(roundButtonClassName, "fixed inset-e-4 top-4")}
          >
            <X aria-hidden="true" />
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

// Previous on the start side, next on the end side, so they swap in RTL.
// The slides loop, so both are always enabled.
function CarouselArrows() {
  const t = useTranslations("Pages.Gallery.viewer");
  const { scrollPrev, scrollNext } = useCarousel();
  const arrowClassName = cn(
    roundButtonClassName,
    "fixed top-1/2 -translate-y-1/2",
  );

  return (
    <>
      <Button
        variant="ghost"
        aria-label={t("previous")}
        onClick={scrollPrev}
        className={cn(arrowClassName, "inset-s-3")}
      >
        <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
      </Button>
      <Button
        variant="ghost"
        aria-label={t("next")}
        onClick={scrollNext}
        className={cn(arrowClassName, "inset-e-3")}
      >
        <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
      </Button>
    </>
  );
}
