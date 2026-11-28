"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { Plane } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, use, useState } from "react";

type GalleryImage = { id: number; url: string };

type GalleryState = {
  images: GalleryImage[];
  active: number;
  setActive: (index: number) => void;
};

const GalleryContext = createContext<GalleryState | null>(null);

function useGallery() {
  const gallery = use(GalleryContext);
  if (!gallery) throw new Error("Wrap gallery parts in <DetailGallery>");
  return gallery;
}

// Shares the shown image between the hero, its dots and the thumbnail grid.
export default function DetailGallery({
  images,
  children,
}: {
  // Already sorted by sort_order.
  images: GalleryImage[];
  children: React.ReactNode;
}) {
  const [active, setActive] = useState(0);

  return (
    <GalleryContext value={{ images, active, setActive }}>
      {children}
    </GalleryContext>
  );
}

export function GalleryHeroImage({ alt }: { alt: string }) {
  const { images, active } = useGallery();
  const image = images[active];

  if (!image) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-foreground/5">
        <Plane
          className="size-20 text-foreground-2/30"
          strokeWidth={1}
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <Image
      key={image.id}
      src={image.url}
      alt={alt}
      fill
      preload
      sizes="100vw"
      className="animate-in fade-in object-cover duration-300"
    />
  );
}

export function GalleryDots() {
  const t = useTranslations("Detail");
  const { images, active, setActive } = useGallery();

  if (images.length < 2) return null;

  return (
    <div role="group" aria-label={t("gallery")} className="mb-4 flex gap-1.5">
      {images.map((image, index) => (
        <button
          key={image.id}
          type="button"
          aria-label={t("image", { number: index + 1 })}
          aria-current={index === active}
          onClick={() => setActive(index)}
          className={cn(
            "h-1.5 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            index === active ? "w-5 bg-primary" : "w-1.5 bg-foreground/40",
          )}
        />
      ))}
    </div>
  );
}

export function GalleryThumbnails() {
  const t = useTranslations("Detail");
  const { images, active, setActive } = useGallery();

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {images.map((image, index) => (
        <button
          key={image.id}
          type="button"
          aria-label={t("showImage", { number: index + 1 })}
          aria-current={index === active}
          onClick={() => setActive(index)}
          className={cn(
            "relative h-27.5 overflow-hidden rounded-[14px] border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            index === active
              ? "border-primary"
              : "border-transparent hover:border-foreground/30",
          )}
        >
          <Image
            src={image.url}
            alt=""
            fill
            sizes="(min-width: 900px) 20vw, 33vw"
            className="object-cover"
          />
        </button>
      ))}
    </div>
  );
}
