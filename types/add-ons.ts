import type { Money, Translated } from "@/types/fleet";

// An extra from GET /v1/add-ons, e.g. aerial photography. The price is per
// booking, not per hour.
export type AddOn = {
  id: number;
  slug: string;
  name: Translated;
  description: Translated;
  price: Money;
  sort_order: number;
  archived: boolean;
  updated_at: string;
};

export type AddOnListResponse = {
  success: boolean;
  message: string;
  data: { add_ons: AddOn[] };
};
