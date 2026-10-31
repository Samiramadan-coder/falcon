import type { Metadata } from "next";
import AuthHero from "@/components/auth/auth-hero";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <main className="relative flex h-dvh overflow-hidden">
      <AuthHero />

      <div
        className="
          flex 
          w-full 
          flex-col 
          items-center 
          justify-center-safe
          overflow-y-auto 
          px-5 
          py-10 
          lg:w-[min(48%,640px)] 
          lg:shrink-0 lg:px-14
        "
      >
        {children}
      </div>
    </main>
  );
}
