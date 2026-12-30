"use client";

import { Check, Copy } from "lucide-react";
import { useCopy } from "@/hooks/use-copy";
import { Button } from "@/components/ui/button";

// An icon button that copies `value`, with a tick for two seconds and a
// screen-reader announcement. `label` names what it copies ("Copy the IBAN").
export default function CopyButton({
  value,
  label,
  copiedLabel,
  size = "icon-sm",
}: {
  value: string;
  label: string;
  copiedLabel: string;
  size?: "icon-sm" | "icon";
}) {
  const { copied, copy } = useCopy();

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size={size}
        onClick={() => copy(value)}
        aria-label={label}
        className="shrink-0 cursor-pointer text-foreground-2 hover:text-primary"
      >
        {copied ? (
          <Check className="size-4 text-primary" aria-hidden="true" />
        ) : (
          <Copy className="size-4" aria-hidden="true" />
        )}
      </Button>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </>
  );
}
