import { getTranslations } from "next-intl/server";
import LanguageSwitcher from "@/components/more/language-switcher";
import { CardDescription } from "@/components/ui/card";
import ProfileCard from "./profile-card";

export default async function LanguagePreference() {
  const t = await getTranslations("Pages.Profile.Language");

  return (
    <ProfileCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      contentClassName="flex flex-col gap-3"
    >
      <LanguageSwitcher />
      <CardDescription className="text-muted-foreground">{t("hint")}</CardDescription>
    </ProfileCard>
  );
}
