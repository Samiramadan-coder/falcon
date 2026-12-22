"use client";

import { useState, useTransition } from "react";
import { CreditCard } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { payBooking } from "@/lib/api/bookings";

// Opens a new card checkout for a booking still awaiting its card payment,
// e.g. after a declined card or a closed page, and goes to the gateway's
// page. The gateway sends the customer back here with ?checkout=.
export default function PayBooking({
  reference,
  label,
}: {
  reference: string;
  label: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const pay = () => {
    setError(null);
    startTransition(async () => {
      const result = await payBooking(reference);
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
        onClick={pay}
        className="h-11 w-full cursor-pointer rounded-xl text-[15px] font-semibold"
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
