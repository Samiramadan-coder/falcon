import type { ContactValues } from "@/lib/validations/contact";

// Placeholder until the backend endpoint is ready. Resolves after a short
// delay so the loading state can be seen; throw an Error to show the form's
// error message.
export async function sendContactMessage(values: ContactValues): Promise<void> {
  // TODO: call the contact endpoint.
  void values;
  await new Promise<void>((resolve) => setTimeout(resolve, 800));
}
