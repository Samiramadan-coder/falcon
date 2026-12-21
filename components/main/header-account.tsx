import { cn } from "@/lib/utils";
import { User } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SheetClose } from "@/components/ui/sheet";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/api/sessions";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import NotificationsBellServer from "./notifications-bell-server";

export type HeaderButtonSize = "desktop" | "mobile";

export const outlinePillClassName =
  "cursor-pointer rounded-full border-foreground/35 bg-transparent font-semibold hover:bg-white/20";

const sizeClassNames: Record<HeaderButtonSize, string> = {
  desktop: "h-11 px-4.5 py-2.5 text-sm",
  mobile: "h-10 gap-2 px-4 text-sm",
};

// A header_buttons style from the dashboard: "primary" is filled, anything
// else gets the outlined pill.
export function headerButtonClassName(
  style: string | undefined,
  size: HeaderButtonSize,
) {
  return style === "primary"
    ? cn("cursor-pointer rounded-full font-semibold", sizeClassNames[size])
    : cn(outlinePillClassName, sizeClassNames[size]);
}

export function withSheetClose(
  closesSheet: boolean | undefined,
  node: React.ReactNode,
) {
  return closesSheet ? <SheetClose asChild>{node}</SheetClose> : node;
}

// A header button set in the dashboard.
export function HeaderButton({
  href,
  label,
  style,
  size,
  closesSheet,
  icon,
}: {
  href: string;
  label: string;
  style?: string;
  size: HeaderButtonSize;
  closesSheet?: boolean;
  icon?: React.ReactNode;
}) {
  return withSheetClose(
    closesSheet,
    <Button
      asChild
      variant={style === "primary" ? "default" : "outline"}
      className={headerButtonClassName(style, size)}
    >
      <Link href={href}>
        {icon}
        {label}
      </Link>
    </Button>,
  );
}

// The dashboard's /sign-in button. Without one (null) signed-out visitors
// see nothing there; undefined (the API is down) falls back to ours.
export type SignInSlot = { label: string; style: string } | null | undefined;

type Props = {
  signIn: SignInSlot;
  size: HeaderButtonSize;
  showIcon?: boolean;
  // Close the mobile menu on click.
  closesSheet?: boolean;
};

// Shown while the user loads and for signed-out visitors.
export async function SignInButton({
  signIn,
  size,
  showIcon,
  closesSheet,
}: Props) {
  if (signIn === null) return null;

  const t = await getTranslations("Header");

  return (
    <HeaderButton
      href="/sign-in"
      label={signIn?.label ?? t("signIn")}
      style={signIn?.style ?? "secondary"}
      size={size}
      closesSheet={closesSheet}
      icon={showIcon && <User className="size-4" />}
    />
  );
}

// Reads the auth cookie and calls the API, so render it inside <Suspense>
// to keep the rest of the page prerendered. Signed-in users get their avatar
// in place of the sign-in button.
export default async function HeaderAccount(props: Props) {
  const user = await getCurrentUser();

  if (!user) return <SignInButton {...props} />;

  const t = await getTranslations("Pages.More");

  // The bell (a link to the notifications page in the mobile menu), then the
  // avatar, which opens the account page.
  return (
    <>
      <NotificationsBellServer asLink={props.closesSheet} />
      {withSheetClose(
        props.closesSheet,
        <Link
          href="/more"
          aria-label={t("metaTitle")}
          className="shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Avatar className="size-10 border border-foreground/35">
            <AvatarImage
              // undefined, not "": an empty src makes the browser fetch
              // the page again. The fallback shows instead.
              src={user.avatar_url ?? undefined}
              alt=""
              className="object-cover"
            />
            <AvatarFallback className="bg-white/10 font-big-shoulders text-xl font-extrabold text-white">
              <User className="size-4" />
            </AvatarFallback>
          </Avatar>
        </Link>,
      )}
    </>
  );
}
