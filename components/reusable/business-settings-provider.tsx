"use client";

import { createContext, useContext } from "react";
import { DEFAULT_BUSINESS_SETTINGS } from "@/lib/business-settings-shared";
import type { BusinessSettings } from "@/types/business-settings";

// Wraps only the client flows that need the rules (booking, gift), so the
// rest of the site doesn't carry them in its payload. Server components call
// getBusinessSettings() directly instead.
const BusinessSettingsContext = createContext<BusinessSettings>(
  DEFAULT_BUSINESS_SETTINGS,
);

export default function BusinessSettingsProvider({
  value,
  children,
}: {
  value: BusinessSettings;
  children: React.ReactNode;
}) {
  return (
    <BusinessSettingsContext value={value}>{children}</BusinessSettingsContext>
  );
}

export function useBusinessSettings() {
  return useContext(BusinessSettingsContext);
}
