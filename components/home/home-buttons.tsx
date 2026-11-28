import PillLink from "@/components/reusable/pill-link";
import type { HomeButton } from "@/lib/home-sections";

// A home section's buttons from the dashboard: "primary" is filled, anything
// else outlined. `ghostClassName` restyles the outlined ones (e.g. ink on the
// light paper band).
export default function HomeButtons({
  buttons,
  ghostClassName,
}: {
  buttons: HomeButton[];
  ghostClassName?: string;
}) {
  return buttons.map((button) => {
    const primary = button.style === "primary";

    return (
      <PillLink
        key={button.href + button.label}
        href={button.href}
        variant={primary ? "primary" : "ghost"}
        className={primary ? undefined : ghostClassName}
        external={/^(https?:|mailto:|tel:)/.test(button.href)}
      >
        {button.label}
      </PillLink>
    );
  });
}
