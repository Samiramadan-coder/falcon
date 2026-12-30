import { cn } from "cn";

export default function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    // Tablets line up with the header; phones and desktops keep a slim edge.
    <div className={cn("container mx-auto px-4 md:max-xl:px-14", className)}>
      {children}
    </div>
  );
}
