import Image from "next/image";
import { Metadata } from "next";
import Logo from "@/components/reusable/logo";
import authPlane from "@/public/auth-plane.webp";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="h-dvh overflow-hidden flex relative text-[#f3efe4]">
      <div className="hidden lg:block flex-1 border-e border-border relative">
        <Image
          src="/auth-bg.webp"
          alt="Auth Background"
          fill
          className="object-cover"
          loading="eager"
          fetchPriority="high"
        />

        <div className="absolute inset-0 bg-linear-to-b from-background/45 via-background/0 to-background/90" />

        <div className="relative h-full flex flex-col justify-between p-14 z-1">
          <Logo size={150} />

          <div className="flex justify-end">
            <Image
              src={authPlane}
              alt="Auth Plane"
              className="w-full h-auto max-w-3xl"
              sizes="(max-width: 768px) 100vw, 50vw"
              loading="eager"
            />
          </div>

          <div className="max-w-110">
            <h2 className="ltr:font-big-shoulders text-balance text-[56px] font-extrabold leading-[0.95] rtl:leading-[1.2]">
              The sky is calling. Answer it.
            </h2>
            <p className="mt-5 text-pretty text-[17px] leading-relaxed text-foreground-2">
              Emirates Falcons Aviation — private flights, pilot training, and
              trial flights over Al Ain.
            </p>
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="flex w-full flex-col items-center justify-center-safe overflow-y-auto px-5 py-10 min-[1024px]:w-[min(48%,640px)] min-[1024px]:shrink-0 min-[1024px]:px-14">
        {children}
      </div>
    </main>
  );
}
