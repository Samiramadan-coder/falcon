import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { useTranslations } from "next-intl";
// Imported, not linked as /logo.svg: the hashed URL is cached for good.
import logo from "@/public/logo.svg";

// The viewBox of public/logo.svg; the logo is wider than it is tall.
const LOGO_WIDTH = 686;
const LOGO_HEIGHT = 365;

// `size` is the logo's width; the height keeps its proportions.
export default function Logo({ size = 100 }: { size?: number }) {
  const t = useTranslations("Metadata");

  return (
    <Link href="/">
      <Image
        src={logo}
        alt={t("title")}
        width={size}
        height={Math.round((size * LOGO_HEIGHT) / LOGO_WIDTH)}
        preload
        className="h-auto w-auto"
      />
    </Link>
  );
}
