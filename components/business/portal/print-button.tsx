"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PrintButton({ label }: { label: string }) {
  return (
    <Button
      type="button"
      onClick={() => window.print()}
      className="h-12 w-fit cursor-pointer gap-2 rounded-full px-6 font-bold"
    >
      <Printer className="size-4" aria-hidden="true" />
      {label}
    </Button>
  );
}
