// Shared by the bank transfer form and its Server Action.

// POST /me/enrollments/{reference}/installments/{n}/bank-transfer: the
// receipt is a JPG, PNG or PDF of up to 10 MB.
export const RECEIPT_MAX_MB = 10;
export const RECEIPT_MAX_BYTES = RECEIPT_MAX_MB * 1024 * 1024;
export const RECEIPT_ACCEPT =
  "image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf";

const RECEIPT_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const RECEIPT_EXTENSIONS = /\.(jpe?g|png|pdf)$/i;

// A file the browser left without a type still counts by its extension.
export const isAllowedReceipt = (file: File) =>
  file.type
    ? RECEIPT_TYPES.includes(file.type)
    : RECEIPT_EXTENSIONS.test(file.name);

// The bank's own reference for the transfer, as the customer copies it.
export const TRANSFER_REFERENCE_MAX = 100;

// YYYY-MM-DD.
export const isIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);
