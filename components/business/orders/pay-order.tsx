"use client";

import { useState, useTransition } from "react";
import { CreditCard } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { payOrderByCard } from "@/lib/api/corporate";

// Opens a new card checkout for a card order still awaiting payment, e.g.
// after a declined card, and goes to the gateway's page. The gateway sends
// the customer back to the order with ?checkout=.
export default function PayOrder({
  number,
  label,
}: {
  number: string;
  label: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const pay = () => {
    setError(null);
    startTransition(async () => {
      const result = await payOrderByCard(number);
      if (result.ok) {
        window.location.assign(result.data.url);
        return;
      }
      setError(result.message);
      // The payment may have come through or the order changed meanwhile.
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        disabled={pending}
        onClick={pay}
        className="h-12 w-fit cursor-pointer gap-2 rounded-full px-6 font-bold"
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
