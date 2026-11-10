"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

// Gift code entry. Layout only for now.
// TODO: look the code up and redeem it once the gift endpoints exist
// (wallet credit → added to the wallet, flight voucher → opens booking;
// signed-out visitors go to sign in and come back here).
export default function GiftRedeemForm() {
  const t = useTranslations("Pages.GiftRedeem");
  const [code, setCode] = useState("");

  return (
    <form
      noValidate
      onSubmit={(event) => event.preventDefault()}
      className="flex min-w-0 flex-col gap-5"
    >
      <LabeledField id="gift-code" label={t("codeLabel")}>
        <Input
          id="gift-code"
          dir="ltr"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="EFA-GV-XXXXXX / EFA-B-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className={cn(
            controlClassName,
            "h-14 rounded-2xl text-start font-mono text-[18px] tracking-[0.08em] uppercase md:text-[18px] placeholder:tracking-normal placeholder:normal-case",
          )}
        />
      </LabeledField>

      <SubmitBtn disabled={code.trim().length === 0}>
        {t("submit")}
        <ArrowRight className="size-4.5 rtl:rotate-180" aria-hidden />
      </SubmitBtn>
    </form>
  );
}
