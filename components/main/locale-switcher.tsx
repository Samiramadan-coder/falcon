"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

// Links to the current page in the other locale, labelled in that locale's
// own language (e.g. "عربي" while browsing in English).
export default function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const isArabic = locale === "ar";

  return (
    <Link
      href={pathname}
      locale={isArabic ? "en" : "ar"}
      lang={isArabic ? "en" : "ar"}
      className="text-[15px] font-medium transition-colors hover:text-primary"
    >
      {isArabic ? "English" : "عربي"}
    </Link>
  );
}
