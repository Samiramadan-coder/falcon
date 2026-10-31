import BackBtn from "./back-btn";
import { Card } from "@/components/ui/card";

type AuthCardProps = {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  showBackBtn?: boolean;
};

export default function AuthCard({
  children,
  eyebrow,
  title,
  description,
  showBackBtn = true,
}: AuthCardProps) {
  return (
    // `shrink-0` keeps the card at its content height so the layout column
    // scrolls instead of the card clipping (Card has overflow-hidden).
    <Card className="w-full max-w-130 shrink-0 gap-0 rounded-[28px] p-6 sm:p-10">
      {showBackBtn && <BackBtn />}

      <header className="mb-8">
        <p className="mb-3 text-[15px] font-medium text-primary">{eyebrow}</p>

        <h1 className="text-balance font-big-shoulders text-[40px] leading-[0.98] font-extrabold sm:text-[48px] rtl:leading-[1.2]">
          {title}
        </h1>

        <p className="mt-4 max-w-sm text-pretty text-[17px] leading-relaxed text-foreground-2">
          {description}
        </p>
      </header>

      <div className="flex flex-col gap-4.5">{children}</div>
    </Card>
  );
}
