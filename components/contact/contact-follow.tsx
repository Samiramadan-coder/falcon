import { getTranslations } from "next-intl/server";
import { getSocialLinks } from "@/lib/contact";
import SocialIcon from "@/components/main/social-icon";
import PanelCard from "@/components/reusable/panel-card";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";

export default async function ContactFollow() {
  const [t, socialLinks] = await Promise.all([
    getTranslations(),
    getSocialLinks(),
  ]);

  return (
    <motion.div {...fadeUp()}>
      <PanelCard className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-[26px] font-bold">
            {t("Pages.Contact.follow.title")}
          </h2>
          <p className="text-[17px] text-foreground-2">
            {t("Pages.Contact.follow.description")}
          </p>
        </div>

        <ul className="flex flex-wrap gap-3 md:shrink-0">
          {socialLinks.map((social) => (
            <li key={social.platform}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-12 items-center justify-center rounded-full border border-border transition-colors hover:border-primary hover:text-primary"
              >
                <SocialIcon platform={social.platform} className="size-5" />
                <span className="sr-only">
                  {social.label}
                  {t("Pages.Contact.opensInNewTab")}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </PanelCard>
    </motion.div>
  );
}
