import { Link } from "@/i18n/navigation";
import Logo from "@/components/reusable/logo";
import { LucideIcon, UserRound } from "lucide-react";

export default function RoleSelectPage() {
  return (
    <div>
      <div className="flex justify-center mb-10">
        <Logo size={90} />
      </div>

      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-6 bg-primary h-px" />
        <span className="text-primary text-[11px] uppercase tracking-[0.18rem]">
          welcome
        </span>
      </div>

      <h1 className="ltr:font-heading leading-[1.15] font-bold text-[32px]">
        How would you like to explore?
      </h1>

      <p className="text-[15px] font-normal mt-2.5 leading-[1.6] text-[#b8b3a6]">
        You can always sign up as a member later to unlock booking and training.
      </p>

      <div className="flex flex-col gap-3.5 mt-8">
        <RoleCard
          href="/"
          icon={UserRound}
          title="Continue as Guest"
          subtitle="Browse the fleet, courses, and experiences. Sign up anytime to book."
        />
        <RoleCard
          href="/sign-in"
          icon={UserRound}
          title="Sign Up as Member"
          subtitle="Full access — book flights, track training, earn certificates, and manage your wallet."
        />
      </div>

      <p className="mt-6 text-center text-[13px] text-[#6E6A60]">
        <span>Already a member?</span>
        <Link href="/sign-in" className="text-primary ml-1">
          Sign In
        </Link>
      </p>
    </div>
  );
}

function RoleCard({
  href,
  icon,
  title,
  subtitle,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
}) {
  const Icon = icon;
  return (
    <Link
      href={href}
      className="w-full p-5 bg-[#101c34] border border-[#2c4270] rounded-xs flex items-start gap-4"
    >
      <div className="size-11 border border-[#d4af374d] rounded-xs grid place-content-center">
        <Icon className="text-primary size-5" />
      </div>

      <div className="flex-1">
        <div className="ltr:font-heading font-bold text-[17px] text-[#f3efe4] mb-0.5">
          {title}
        </div>

        <div className="text-[13px] leading-normal text-[#b8b3a6]">
          {subtitle}
        </div>
      </div>
    </Link>
  );
}
