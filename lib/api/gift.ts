import { giftConfig } from "@/constants/gift";
import type { GiftValues } from "@/lib/validations/gift";

// Letters and digits that can't be misread (no I, O, 0 or 1).
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export type CreatedGift = { code: string; expiresAt: Date };

// Placeholder until the payment and gift endpoints are ready. Resolves after a
// short delay with a fake voucher code; throw an Error to show the payment
// error message.
export async function createGift(values: GiftValues): Promise<CreatedGift> {
  // TODO: take payment and create the gift on the backend.
  void values;
  await new Promise<void>((resolve) => setTimeout(resolve, 900));

  const suffix = Array.from(
    { length: 6 },
    () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)],
  ).join("");
  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + giftConfig.validityMonths);

  return { code: `EFA-GV-${suffix}`, expiresAt };
}
