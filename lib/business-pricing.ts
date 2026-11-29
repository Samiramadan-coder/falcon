import {
  corporateConfig,
  corporateProducts,
  type CorporatePackage,
} from "@/constants/business";

const roundAed = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

function discountFor(vouchers: number) {
  return corporateConfig.discountTiers.reduce(
    (percent, tier) => (vouchers >= tier.minVouchers ? tier.percent : percent),
    0,
  );
}

// Discount comes off the subtotal first, then VAT is added on top.
export function quotePackage(pkg: CorporatePackage, vatRate: number) {
  const vouchers = pkg.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = pkg.items.reduce(
    (sum, item) =>
      sum + corporateProducts[item.product].unitPriceAed * item.quantity,
    0,
  );
  const discountPercent = discountFor(vouchers);
  const discounted = subtotal * (1 - discountPercent / 100);
  const total = roundAed(discounted * (1 + vatRate));
  const nextTier = corporateConfig.discountTiers.find(
    (tier) => tier.minVouchers > vouchers,
  );

  return {
    vouchers,
    discountPercent,
    total,
    perVoucher: roundAed(total / vouchers),
    nextTier: nextTier && {
      percent: nextTier.percent,
      vouchersNeeded: nextTier.minVouchers - vouchers,
    },
  };
}
