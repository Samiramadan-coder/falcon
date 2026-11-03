import { User } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SheetClose } from "@/components/ui/sheet";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/api/sessions";

type Props = {
  className?: string;
  showIcon?: boolean;
  // Close the mobile menu on click.
  closesSheet?: boolean;
};

function withSheetClose(
  closesSheet: boolean | undefined,
  node: React.ReactNode,
) {
  return closesSheet ? <SheetClose asChild>{node}</SheetClose> : node;
}

// Shown while the user loads and for signed-out visitors.
export async function SignInButton({
  className,
  showIcon,
  closesSheet,
}: Props) {
  const t = await getTranslations("Header");

  return withSheetClose(
    closesSheet,
    <Button asChild variant="outline" className={className}>
      <Link href="/sign-in">
        {showIcon && <User className="size-4" />}
        {t("signIn")}
      </Link>
    </Button>,
  );
}

// Reads the auth cookie and calls the API, so render it inside <Suspense>
// to keep the rest of the page prerendered.
export default async function HeaderAccount(props: Props) {
  const user = await getCurrentUser();

  if (!user) return <SignInButton {...props} />;

  const t = await getTranslations("Header");

  return withSheetClose(
    props.closesSheet,
    <Button
      asChild
      variant="outline"
      size="icon"
      className="rounded-full bg-transparent size-10 cursor-pointer hover:bg-white/10"
    >
      <Link href="/profile" aria-label={t("account")} title={user.name}>
        <User className="size-4" />
      </Link>
    </Button>,
  );
}
