import "server-only";

import type { Locale } from "@/i18n/routing";
import { getSiteConfig } from "@/lib/site-config";
import { fallbackContact } from "@/constants/contact";

export type Contact = {
  // As the dashboard sends it, e.g. "+971543262721".
  phone: string;
  email: string;
  // Localized; null while the API is down, so callers keep their own copy.
  address: string | null;
  hours: string | null;
  links: {
    phone: string;
    email: string;
    // null when the dashboard has no WhatsApp number.
    whatsapp: string | null;
    // Directions; null until the dashboard sets map_url.
    map: string | null;
  };
};

// wa.me takes the number as digits only, without "+" or spaces.
const whatsappHref = (number: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}`;

// The club's contact details from the site config, with the links built
// from them. Falls back to fallbackContact if the API is down.
export async function getContact(locale: Locale): Promise<Contact> {
  const contact = (await getSiteConfig())?.contact;

  const phone = contact?.phone || fallbackContact.phone;
  const email = contact?.email || fallbackContact.email;
  const whatsapp = contact ? contact.whatsapp : fallbackContact.whatsapp;

  return {
    phone,
    email,
    address: contact?.address[locale] ?? null,
    hours: contact?.hours[locale] ?? null,
    links: {
      phone: `tel:${phone.replace(/\s/g, "")}`,
      email: `mailto:${email}`,
      whatsapp: whatsapp ? whatsappHref(whatsapp) : null,
      map: contact?.map_url ?? null,
    },
  };
}
