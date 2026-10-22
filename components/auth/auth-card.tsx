import BackBtn from "./back-btn";
import { Card } from "../ui/card";

export default function AuthCard({
  children,
  title,
  subtitle,
  description,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
}) {
  return (
    <Card className="p-6 sm:p-10 rounded-[28px] gap-0 shrink-0">
      <BackBtn />

      <div className="mb-8">
        <p className="mb-3 text-[15px] font-medium text-primary">{subtitle}</p>

        <h1 className="font-big-shoulders text-balance text-[40px] font-extrabold leading-[0.98] sm:text-[48px] rtl:leading-[1.2]">
          {title}
        </h1>

        <p className="mt-4 text-pretty text-[17px] leading-relaxed text-foreground-2 max-w-sm">
          {description}
        </p>
      </div>

      {children}
    </Card>
  );
}
