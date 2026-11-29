// localStorage key holding the id of the announcement the visitor closed.
export const ANNOUNCEMENT_STORAGE_KEY = "dismissed-announcement";

// The networks we have an icon for (see SocialIcon), with their names.
export const socialPlatforms = {
  instagram: "Instagram",
  tiktok: "TikTok",
  threads: "Threads",
  youtube: "YouTube",
  linkedin: "LinkedIn",
} as const;

export type SocialPlatform = keyof typeof socialPlatforms;

// Used only while the dashboard has none (contact.social is empty) or the
// API is down; the live links come from the site config (lib/contact.ts).
export const fallbackSocialLinks: { platform: SocialPlatform; href: string }[] =
  [
    { platform: "instagram", href: "https://instagram.com/emiratesfalcons" },
    { platform: "tiktok", href: "https://tiktok.com/@emiratesfalcons" },
    { platform: "youtube", href: "https://youtube.com/@emiratesfalcons" },
    {
      platform: "linkedin",
      href: "https://linkedin.com/company/emiratesfalcons",
    },
  ];
