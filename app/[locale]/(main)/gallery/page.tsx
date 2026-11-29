import type { Metadata } from "next";
import { dashboardMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import { getGalleryAlbums } from "@/lib/gallery";
import GalleryCta from "@/components/gallery/gallery-cta";
import GalleryCard from "@/components/gallery/gallery-card";
import GalleryEmpty from "@/components/gallery/gallery-empty";
import GalleryBrowser from "@/components/gallery/gallery-browser";
import { loadGallerySearchParams } from "@/lib/gallery-search-params";
import GalleryContainer from "@/components/gallery/gallery-container";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("gallery", {
    title: t("Pages.Gallery.title"),
    description: t("Pages.Gallery.description"),
  });
}

export default async function GalleryPage({
  searchParams,
}: PageProps<"/[locale]/gallery">) {
  const { category } = await loadGallerySearchParams(searchParams);
  const albums = await getGalleryAlbums({ category });

  return (
    <GalleryContainer>
      <GalleryBrowser>
        {albums.length === 0 ? (
          <GalleryEmpty />
        ) : (
          <ul className="columns-2 gap-3.5 sm:columns-3">
            {albums.map((album, index) => (
              <li key={album.id} className="break-inside-avoid">
                <GalleryCard
                  album={album}
                  tall={index % 3 === 0}
                  eager={index < 3}
                />
              </li>
            ))}
          </ul>
        )}
      </GalleryBrowser>
      <GalleryCta />
    </GalleryContainer>
  );
}
