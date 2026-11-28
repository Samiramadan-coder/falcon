import GallerySkeleton from "@/components/gallery/gallery-skeleton";
import GalleryContainer from "@/components/gallery/gallery-container";

export default function Loading() {
  return (
    <GalleryContainer>
      <GallerySkeleton />
    </GalleryContainer>
  );
}
