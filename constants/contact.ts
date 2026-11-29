// Used only while the site config API is down; the live values come from
// GET /v1/site-config (see lib/contact.ts).
export const fallbackContact = {
  phone: "+971543262721",
  whatsapp: "+971543262721",
  email: "info@emiratesfalcons.ae",
} as const;

// Our map, used until the dashboard sets contact.map_url (lib/contact.ts
// builds the embed and directions from it then).
export const contactLinks = {
  mapEmbed:
    "https://www.google.com/maps?q=Block+802,+Al+Shaqq,+Nahil+Road,+Al+Ain,+UAE&output=embed",
  directions:
    "https://www.google.com/maps/dir/?api=1&destination=Block+802,+Al+Shaqq,+Nahil+Road,+Al+Ain,+UAE",
} as const;

// Each key maps to `Pages.Contact.form.subjects.<key>`.
export const contactSubjects = [
  "general",
  "flight",
  "course",
  "events",
  "other",
] as const;

export type ContactSubject = (typeof contactSubjects)[number];

// Each key maps to `Pages.Contact.details.openingHours.<key>`.
export const openingHours = ["weekdays", "friday"] as const;

// Each key maps to `Pages.Contact.faq.items.<key>`.
export const contactFaq = [
  "licence",
  "bring",
  "weather",
  "booking",
  "academy",
] as const;
