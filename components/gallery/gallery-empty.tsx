import { Images } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getSocialLinks } from "@/lib/contact";

export default async function GalleryEmpty() {
  const [t, social] = await Promise.all([getTranslations(), getSocialLinks()]);
  const instagram = social.find((link) => link.platform === "instagram");

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-card text-primary">
        <Images className="size-6" aria-hidden="true" />
      </span>
      <p className="text-[15px] text-foreground-2">
        {t("Pages.Gallery.empty")}
      </p>
      {instagram && (
        <a
          href={instagram.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[14px] font-semibold text-primary hover:underline"
        >
          {t("Pages.Events.followInstagram")}
        </a>
      )}
    </div>
  );
}
