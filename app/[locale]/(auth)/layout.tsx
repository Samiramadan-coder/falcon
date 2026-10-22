import { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen flex relative text-[#f3efe4]">
      <div className="hidden lg:block flex-1 border-e border-[#2c4270] relative">
        <Image
          src="/auth-bg.webp"
          alt="Auth Background"
          fill
          className="object-cover"
        />

        <div className="absolute inset-0 bg-linear-to-b from-[#0a1428]/35 to-[#0a1428]/92" />

        <div className="absolute inset-0 flex items-end justify-start p-16">
          <div>
            <div className="w-8 h-px bg-primary mb-5" />

            <h2 className="ltr:font-heading text-[32px] font-bold">
              The sky is calling. Answer it.
            </h2>

            <p className="font-normal text-sm text-[#b8b3a6] mt-3.5 max-w-95">
              Emirates Falcons Aviation — private flights, pilot training, and
              trial flights over Al Ain.
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-8 md:p-16 w-full lg:w-115">{children}</div>
    </main>
  );
}
