"use client";

import { useEffect } from "react";
import { CircleAlert, CircleCheck, Clock } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Checkout } from "@/types/wallet";

const POLL_MS = 3000;

// Where a card checkout stands after the gateway sent the customer back with
// ?checkout={id}. While it's pending the page reloads its data, which asks
// GET /me/checkouts/{id} again and picks up the result once the gateway
// reports it. The caller words each state.
export default function CheckoutNotice({
  checkout,
  text,
}: {
  checkout: Pick<Checkout, "status">;
  text: { paid: string; pending: string; failed: string };
}) {
  const router = useRouter();
  const pending = checkout.status === "pending";

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => router.refresh(), POLL_MS);
    return () => clearTimeout(timer);
  }, [pending, router, checkout]);

  const paid = checkout.status === "paid";
  const Icon = paid ? CircleCheck : pending ? Clock : CircleAlert;

  return (
    <p
      role="status"
      className={cn(
        "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-[14px]",
        paid && "border-emerald-400/30 bg-emerald-400/8",
        pending && "border-primary/30 bg-primary/8",
        !paid && !pending && "border-destructive/30 bg-destructive/8",
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0",
          paid
            ? "text-emerald-400"
            : pending
              ? "text-primary"
              : "text-destructive",
        )}
      />
      {paid ? text.paid : pending ? text.pending : text.failed}
    </p>
  );
}
