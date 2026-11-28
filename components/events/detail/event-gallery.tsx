"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { CalendarDays } from "lucide-react";
import { useTranslations } from "next-intl";

// The main photo, with a strip of thumbnails that switch it when the event
// has more than one image.
export default function EventGallery({
  images,
  alt,
}: {
  // Already sorted by sort_order.
  images: { id: number; url: string }[];
  alt: string;
}) {
  const t = useTranslations("Detail");
  const [active, setActive] = useState(0);
  const image = images[active];

  return (
    <div>
      <div className="relative h-85 overflow-hidden rounded-2xl border border-border">
        {image ? (
          <Image
            key={image.id}
            src={image.url}
            alt={alt}
            fill
            preload
            sizes="(min-width: 1100px) 730px, 100vw"
            className="animate-in fade-in object-cover duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-foreground/5">
            <CalendarDays
              className="size-20 text-foreground-2/30"
              strokeWidth={1}
              aria-hidden="true"
            />
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div
          role="group"
          aria-label={t("gallery")}
          className="mt-2.5 flex gap-2 overflow-x-auto"
        >
          {images.map((thumb, index) => (
            <button
              key={thumb.id}
              type="button"
              aria-label={t("showImage", { number: index + 1 })}
              aria-current={index === active}
              onClick={() => setActive(index)}
              className={cn(
                "relative h-16 w-22.5 shrink-0 cursor-pointer overflow-hidden rounded-2xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                index === active
                  ? "border-primary"
                  : "border-border hover:border-foreground/30",
              )}
            >
              <Image
                src={thumb.url}
                alt=""
                fill
                sizes="90px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
