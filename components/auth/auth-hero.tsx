import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Logo from "@/components/reusable/logo";
import authBg from "@/public/auth-bg.webp";
import authPlane from "@/public/auth-plane.webp";

// Decorative side panel of the auth layout; hidden below `lg`.
export default async function AuthHero() {
  const t = await getTranslations("Auth.Hero");

  return (
    <aside className="relative hidden flex-1 border-e border-border lg:block">
      <Image
        src={authBg}
        alt=""
        fill
        sizes="50vw"
        placeholder="blur"
        className="object-cover"
        preload
      />

      <div className="absolute inset-0 bg-linear-to-b from-background/45 via-background/0 to-background/90" />

      <div className="relative z-1 flex h-full flex-col justify-between p-14">
        <div className="max-w-37.5">
          <Logo size={150} />
        </div>

        <div className="flex justify-end">
          <Image
            src={authPlane}
            alt=""
            sizes="50vw"
            className="h-auto w-full max-w-3xl"
            preload
          />
        </div>

        <div className="max-w-110">
          <h2 className="text-balance text-[56px] leading-[0.95] font-extrabold ltr:font-big-shoulders rtl:leading-[1.2]">
            {t("title")}
          </h2>
          <p className="mt-5 text-pretty text-[17px] leading-relaxed text-foreground-2">
            {t("description")}
          </p>
        </div>
      </div>
    </aside>
  );
}
