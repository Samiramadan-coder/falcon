"use client";

import { Button } from "../ui/button";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "@/i18n/navigation";

export default function BackBtn() {
  const router = useRouter();

  return (
    <Button
      size="icon"
      variant="outline"
      onClick={() => router.back()}
      className="rounded-full bg-transparent size-10 hover:border-primary hover:bg-transparent hover:text-primary mb-6 cursor-pointer"
    >
      <ChevronLeft className="rtl:rotate-180" />
    </Button>
  );
}
