import Image from "next/image";
import { cn } from "@/lib/utils";
import { Images } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import type { GalleryAlbum } from "@/types/gallery";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import GalleryAlbumDialog from "./gallery-album-dialog";

// One tile of the masonry grid: cover, category badge, title, location and
// date. Albums with photos open them in a popup; empty ones are just a tile.
export default async function GalleryCard({
  album,
  tall,
  eager = false,
}: {
  album: GalleryAlbum;
  // Every third tile is 3:4 instead of square, which staggers the columns.
  tall: boolean;
  eager?: boolean;
}) {
  const t = await getTranslations("Pages.Gallery");
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;
  const images = album.images.toSorted((a, b) => a.sort_order - b.sort_order);
  const [cover] = images;
  const title = album.title[locale];
  const category = t(`categories.${album.category}`);
  const location = album.location[locale];
  const date = format.dateTime(new Date(album.taken_on), {
    day: "numeric",
    month: "short",
    year: "numeric",
    // A plain date: read it as UTC so it never shifts a day.
    timeZone: "UTC",
  });

  const tile = (
    <span
      className={cn(
        "relative block w-full",
        tall ? "aspect-3/4" : "aspect-square",
      )}
    >
      {cover ? (
        <Image
          src={cover.url}
          alt=""
          fill
          preload={eager}
          sizes="(min-width: 1100px) 360px, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center bg-foreground/5">
          <Images
            className="size-14 text-foreground-2/30"
            strokeWidth={1}
            aria-hidden="true"
          />
        </span>
      )}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-transparent from-55% to-background/90"
      />
      <span className="absolute inset-s-2.5 top-2.5 rounded-2xl border border-primary/40 bg-background/75 px-2.5 py-1.25 text-[14px] text-primary">
        {category}
      </span>
      <span className="absolute inset-x-3 bottom-2.5 block text-start">
        <span className="block text-[14px] font-semibold text-hz-sand">
          {title}
        </span>
        <span className="mt-0.5 block text-[14px] text-foreground-2">
          {location}
          {" · "}
          <time dateTime={album.taken_on}>{date}</time>
        </span>
      </span>
    </span>
  );

  const className =
    "group mb-3.5 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-border bg-card";

  if (images.length === 0) {
    return <article className={className}>{tile}</article>;
  }

  return (
    <GalleryAlbumDialog
      title={title}
      meta={[category, location, date]}
      slides={images.map((image) => ({
        id: image.id,
        url: image.url,
        caption: image.caption[locale],
      }))}
      label={t("openAlbum", { title, count: images.length })}
      className={cn(
        className,
        "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
      )}
    >
      {tile}
    </GalleryAlbumDialog>
  );
}
