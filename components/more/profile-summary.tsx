import type { User } from "@/types/common";
import { getMyMembership, isMembershipActive } from "@/lib/membership";
import SignOutButton from "./sign-out-button";
import { getFormatter, getTranslations } from "next-intl/server";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

export const summaryCardClassName =
  "mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-linear-135 from-card to-background p-6";

export default async function ProfileSummary({
  user,
  showSignOut = true,
}: {
  user: User;
  showSignOut?: boolean;
}) {
  const [t, format, membership] = await Promise.all([
    getTranslations("Pages.More"),
    getFormatter(),
    getMyMembership(),
  ]);
  const isMember = isMembershipActive(membership);

  return (
    <div className={summaryCardClassName}>
      <div className="flex items-center gap-4">
        <Avatar className="size-14 rounded-2xl border border-primary/30">
          <AvatarImage
            // undefined, not "": an empty src makes the browser fetch the
            // page again. The fallback shows instead.
            src={user.avatar_url ?? undefined}
            alt={user.name}
            className="rounded-2xl object-cover"
          />
          <AvatarFallback className="rounded-2xl bg-primary/10 font-big-shoulders text-xl font-extrabold text-primary">
            {(user.name || "F")[0].toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div>
          <div className="font-big-shoulders text-xl font-extrabold">
            {user.name}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            {isMember && (
              <span className="rounded-2xl bg-primary/12 px-2 py-0.75 text-sm text-primary">
                {t("member")}
              </span>
            )}
            <span className="text-sm text-muted-foreground" dir="ltr">
              {user.email}
            </span>
          </div>
          <div className="mt-1 text-sm text-muted-foreground">
            {t("memberSince", {
              date: format.dateTime(new Date(user.created_at), {
                month: "long",
                year: "numeric",
              }),
            })}
          </div>
        </div>
      </div>

      {showSignOut && <SignOutButton />}
    </div>
  );
}
