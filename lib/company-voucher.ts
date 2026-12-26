// Company voucher codes look like EFA-B-XXXX-XXXX; gift codes EFA-GV-XXXXXX.
export const isCompanyCode = (code: string) => /^EFA-B-/i.test(code.trim());

export const redeemHref = (code: string) =>
  `/gift/redeem?code=${encodeURIComponent(code)}`;

// Signed-in only (PROTECTED_ROUTES): a guest signs in and comes back to it.
export const redeemBookHref = (code: string) =>
  `/gift/redeem/book?code=${encodeURIComponent(code)}`;
