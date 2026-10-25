"use client";

import { cn } from "@/lib/utils";
import { usePathname } from "@/i18n/navigation";
import { useScrolled } from "@/hooks/use-scrolled";

// The <header> element itself: solid with a bottom border, except at the top
// of the home page, where it floats transparently over the full-bleed hero and
// turns solid once you start scrolling.
export default function HeaderShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const isHome = usePathname() === "/";
  const scrolled = useScrolled();
  const solid = !isHome || scrolled;

  return (
    <header
      className={cn(
        // The border is always there (transparent when hidden) so the header
        // height never jumps.
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        solid ? "bg-background" : "border-transparent bg-transparent",
      )}
    >
      {children}
    </header>
  );
}
