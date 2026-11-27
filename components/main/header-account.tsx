import { User } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SheetClose } from "@/components/ui/sheet";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/api/sessions";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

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

  const t = await getTranslations("Pages.More");

  // The avatar opens the account page.
  return withSheetClose(
    props.closesSheet,
    <Link
      href="/more"
      aria-label={t("metaTitle")}
      className="shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Avatar className="size-10 border border-foreground/35">
        <AvatarImage
          src={user.avatar_url ?? ""}
          alt=""
          className="object-cover"
        />
        <AvatarFallback className="bg-white/10 font-big-shoulders text-xl font-extrabold text-white">
          <User className="size-4" />
        </AvatarFallback>
      </Avatar>
    </Link>,
  );
}
