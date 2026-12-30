import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// A section of the profile page. `danger` marks the one that can't be undone.
export default function ProfileCard({
  eyebrow,
  title,
  description,
  danger = false,
  contentClassName,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  danger?: boolean;
  contentClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <Card
      className={cn(
        "gap-5 rounded-2xl [--card-spacing:--spacing(6)]",
        danger ? "ring-danger/30" : "ring-border",
      )}
    >
      <CardHeader className="gap-4">
        <div
          className={cn(
            "flex items-center gap-3 text-sm before:block before:h-px before:w-6 before:bg-current",
            danger ? "text-danger" : "text-primary",
          )}
        >
          {eyebrow}
        </div>
        <CardTitle className="font-big-shoulders text-xl font-extrabold">
          {title}
        </CardTitle>
        {description && (
          <CardDescription className="text-muted-foreground">
            {description}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}
