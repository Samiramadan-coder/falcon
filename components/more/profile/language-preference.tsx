import { getTranslations } from "next-intl/server";
import LanguageSwitcher from "@/components/more/language-switcher";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function LanguagePreference() {
  const t = await getTranslations("Pages.Profile.Language");

  return (
    <Card className="gap-5 rounded-2xl ring-border [--card-spacing:--spacing(6)]">
      <CardHeader className="gap-4">
        <div className="flex items-center gap-3 text-sm text-primary before:block before:h-px before:w-6 before:bg-current">
          {t("eyebrow")}
        </div>
        <CardTitle className="font-big-shoulders text-xl font-extrabold">
          {t("title")}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <LanguageSwitcher />
        <CardDescription className="text-muted-foreground">{t("hint")}</CardDescription>
      </CardContent>
    </Card>
  );
}
