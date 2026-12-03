import {
  aircraftCategories,
  identityDocumentTypes,
  licenceAuthorities,
  licenceTypes,
} from "@/constants/membership";

import { useTranslations } from "next-intl";
import { formatAmount } from "@/lib/utils";
import type { ChoiceOption } from "./shared";

// An amount in AED, in the page's language.
export function useAed() {
  const t = useTranslations("Pages.Membership");
  return (amount: number) =>
    t("price", {
      amount: formatAmount(amount, Number.isInteger(amount) ? 0 : 2),
    });
}

// The form's option lists, with their labels in the page's language.
export function useApplicationOptions() {
  const t = useTranslations("Pages.Membership.application.options");
  return {
    authority: licenceAuthorities.map((value) => ({
      value,
      label: t(`authority.${value}`),
    })),
    licenceType: licenceTypes.map((value) => ({
      value,
      label: t(`licenceType.${value}`),
    })),
    category: aircraftCategories.map((value) => ({
      value,
      label: t(`category.${value}`),
    })),
    idType: identityDocumentTypes.map((value) => ({
      value,
      label: t(`idType.${value}`),
    })),
  };
}

export type ApplicationOptions = ReturnType<typeof useApplicationOptions>;

// The labels of the picked options, joined.
export const labelsOf = <V extends string>(
  list: readonly ChoiceOption<V>[],
  picked: readonly (V | undefined)[] = [],
) =>
  list
    .filter(({ value }) => picked.includes(value))
    .map(({ label }) => label)
    .join(", ");
