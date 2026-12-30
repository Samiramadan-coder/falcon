"use client";

import { useState, useTransition } from "react";
import { CreditCard } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { ActionResult } from "@/lib/api/errors";

// Opens a new card checkout for something still awaiting payment, e.g. after
// a declined card or a closed page, and goes to the gateway's page. The
// gateway sends the customer back to it with ?checkout=. `pay` is the server
// action that opens the checkout.
export default function PayByCard({
  reference,
  pay,
  label,
  className = "h-11 w-full cursor-pointer rounded-xl text-[15px] font-semibold",
}: {
  reference: string;
  pay: (reference: string) => Promise<ActionResult<{ url: string }>>;
  label: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const openCheckout = () => {
    setError(null);
    startTransition(async () => {
      const result = await pay(reference);
      if (result.ok) {
        window.location.assign(result.data.url);
        return;
      }
      setError(result.message);
      // The hold may have run out or the payment come through meanwhile.
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        disabled={pending}
        onClick={openCheckout}
        className={className}
      >
        {pending ? <Spinner /> : <CreditCard aria-hidden="true" />}
        {label}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
