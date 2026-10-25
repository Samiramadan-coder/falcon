// Address text lives in the messages; these are the locale-independent links.
export const contactLinks = {
  phone: "tel:+971543262721",
  whatsapp: "https://wa.me/971543262721",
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
