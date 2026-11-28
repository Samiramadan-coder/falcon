// localStorage key holding the id of the announcement the visitor closed.
export const ANNOUNCEMENT_STORAGE_KEY = "dismissed-announcement";

// TODO: replace the Threads placeholder with the real profile URL.
export const socialLinks = [
  {
    platform: "instagram",
    label: "Instagram",
    href: "https://instagram.com/emiratesfalcons",
  },
  {
    platform: "tiktok",
    label: "TikTok",
    href: "https://tiktok.com/@emiratesfalcons",
  },
  {
    platform: "threads",
    label: "Threads",
    href: "#",
  },
  {
    platform: "youtube",
    label: "YouTube",
    href: "https://youtube.com/@emiratesfalcons",
  },
  {
    platform: "linkedin",
    label: "LinkedIn",
    href: "https://linkedin.com/company/emiratesfalcons",
  },
] as const;

export type SocialPlatform = (typeof socialLinks)[number]["platform"];
