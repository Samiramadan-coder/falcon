"use client";

import { useSyncExternalStore } from "react";
import type {
  CorporateOrderInput,
  CorporateQuote,
} from "@/types/corporate";

// What the business pages hand on, kept in sessionStorage so it survives a
// refresh and the trip to sign in, but not a new tab:
// - the draft: the picked lines and options (written by the package builder,
//   EFA-64, or seeded from ?package=) plus what was typed at checkout;
// - a quote, so a guest who asked for one can open and print it again (the
//   API only lists the quotes of signed-in customers).
//
// Nothing here is a price: totals always come from the API.

export type CheckoutFormDraft = {
  companyName: string;
  tradeLicenceNumber: string;
  trn: string;
  address: string;
  city: string;
  contactName: string;
  email: string;
  phone: string;
  paymentMethod: string;
  deliveryAddress: string;
  deliveryContactName: string;
  deliveryPhone: string;
};

export type BusinessDraft = {
  input?: CorporateOrderInput;
  form?: Partial<CheckoutFormDraft>;
  // Set on the way to sign in, so the checkout reopens on its last step.
  resumeReview?: boolean;
};

const CHANGE_EVENT = "efa-business-draft";
const DRAFT_KEY = "efa-business-draft";
const quoteKey = (number: string) => `efa-business-quote:${number}`;

function read(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or storage off: the page just won't remember it.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function remove(key: string) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Nothing to clear.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function parse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

const subscribe = (notify: () => void) => {
  window.addEventListener(CHANGE_EVENT, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(CHANGE_EVENT, notify);
    window.removeEventListener("storage", notify);
  };
};

// The raw text is the snapshot (a stable string), parsed after: parsing in
// the snapshot would return a new object every render.
function useStored<T>(key: string): T | null | undefined {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => undefined,
  );
  if (raw === undefined) return undefined;
  return parse<T>(raw);
}

// undefined while rendering on the server, null when there is none.
export const useBusinessDraft = () => useStored<BusinessDraft>(DRAFT_KEY);

export function readBusinessDraft(): BusinessDraft {
  return parse<BusinessDraft>(read(DRAFT_KEY)) ?? {};
}

export function saveBusinessDraft(patch: Partial<BusinessDraft>) {
  write(DRAFT_KEY, { ...readBusinessDraft(), ...patch });
}

// Once the order is placed, so the next one starts empty.
export const clearBusinessDraft = () => remove(DRAFT_KEY);

export const saveQuote = (quote: CorporateQuote) =>
  write(quoteKey(quote.number), quote);

export const useStoredQuote = (number: string) =>
  useStored<CorporateQuote>(quoteKey(number));
