import { rise } from "@/lib/motion";
import * as motion from "motion/react-client";
import DetailGallery from "./detail-gallery";

// The frame of a detail page: the hero, a main column that opens with the
// description, the booking card beside it, and the mobile booking bar.
export default function DetailLayout({
  images,
  hero,
  description,
  children,
  card,
  bar,
}: {
  // Already sorted by sort_order.
  images: { id: number; url: string }[];
  hero: React.ReactNode;
  description: string;
  children: React.ReactNode;
  card: React.ReactNode;
  bar: React.ReactNode;
}) {
  return (
    <DetailGallery images={images}>
      <div className="mt-21.25">
        {hero}

        <div className="mx-auto w-full max-w-340 px-5 pb-28 pt-10 sm:px-8 md:max-xl:px-14 min-[900px]:pb-20">
          <div className="grid grid-cols-1 gap-8 min-[900px]:grid-cols-[1fr_340px] min-[900px]:items-start">
            <div className="flex min-w-0 flex-col gap-10">
              <motion.p
                {...rise(0.25)}
                className="max-w-[68ch] text-[17px] leading-relaxed text-foreground-2"
              >
                {description}
              </motion.p>
              {children}
            </div>
            {card}
          </div>
        </div>

        {bar}
      </div>
    </DetailGallery>
  );
}
