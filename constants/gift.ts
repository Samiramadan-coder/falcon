import desertSunset from "@/public/images/exp-desert-sunset.png";

// `valueImage` is the artwork of value vouchers; experience vouchers show the
// route's own photo.
// Amounts, presets, VAT, validity and the message limit come from the
// dashboard (BusinessSettings.gifts / .tax).
export const giftConfig = {
  maxSeats: 8,
  valueImage: desertSunset,
} as const;

// The /my-gifts tabs, picked with ?tab=.
export const myGiftsTabs = ["sent", "received", "credits"] as const;
export type MyGiftsTab = (typeof myGiftsTabs)[number];
