import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type SubmitBtnProps = React.ComponentProps<typeof Button> & {
  label?: React.ReactNode;
  loading?: boolean;
  loadingLabel?: React.ReactNode;
};

// Pass `loading={form.formState.isSubmitting}` when used with react-hook-form.
// Design is overridable through `className`, `variant` and `size`.
export default function SubmitBtn({
  label,
  loading = false,
  loadingLabel,
  children,
  disabled,
  type = "submit",
  className,
  ...props
}: SubmitBtnProps) {
  return (
    <Button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "text-primary-foreground h-14 w-full gap-2 rounded-full text-base font-bold cursor-pointer",
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle className="size-5 animate-spin" />}
      {loading && loadingLabel ? loadingLabel : (children ?? label)}
    </Button>
  );
}
