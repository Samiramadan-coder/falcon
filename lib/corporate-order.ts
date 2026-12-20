import type {
  CorporateCatalog,
  CorporateCatalogPackage,
  CorporateOrderInput,
  CorporatePackageLine,
} from "@/types/corporate";

// What an order starts from before any option is picked; the ready packages
// use the same options.
export const newOrderInput = (
  catalog: CorporateCatalog,
  lines: CorporatePackageLine[] = [],
): CorporateOrderInput => ({
  lines,
  validity_months: catalog.default_validity_months,
  logo: false,
  delivery: "email",
});

// The order for ?package=, or null when there is no such package.
export function packageOrderInput(
  catalog: CorporateCatalog,
  key: CorporateCatalogPackage["key"] | null,
): CorporateOrderInput | null {
  const pkg = catalog.packages.find((item) => item.key === key);
  return pkg ? newOrderInput(catalog, pkg.lines) : null;
}

export const sameOrderInput = (
  a: CorporateOrderInput | null | undefined,
  b: CorporateOrderInput | null | undefined,
) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// Whatever order the lines come in.
export const sameLines = (
  a: CorporatePackageLine[],
  b: CorporatePackageLine[],
) =>
  a.length === b.length &&
  a.every((line) =>
    b.some(
      (other) =>
        other.product === line.product && other.quantity === line.quantity,
    ),
  );
