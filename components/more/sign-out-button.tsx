"use client";

import { useFormStatus } from "react-dom";
import { useTranslations } from "next-intl";
import { signOut } from "@/lib/api/auth";

function SignOutSubmit() {
  const t = useTranslations("Pages.Profile");
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending || undefined}
      className="shrink-0 cursor-pointer rounded-2xl border border-danger/40 bg-danger/8 px-5 py-2.5 text-sm font-semibold text-danger disabled:cursor-default disabled:opacity-70"
    >
      {pending ? t("signingOut") : t("signOut")}
    </button>
  );
}

export default function SignOutButton() {
  return (
    <form action={signOut} className="shrink-0">
      <SignOutSubmit />
    </form>
  );
}
