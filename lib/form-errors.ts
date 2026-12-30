import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ActionFailure } from "@/lib/api/errors";

// Shows a failed action on its form: each error under its field, the first
// one focused, or the message on the whole form when none is about a field
// in `fields`.
export function setActionErrors<T extends FieldValues>(
  setError: UseFormSetError<T>,
  { fieldErrors, message }: Pick<ActionFailure, "fieldErrors" | "message">,
  fields: readonly Path<T>[],
) {
  const errors = Object.entries(fieldErrors ?? {}).filter(
    (entry): entry is [Path<T>, string] =>
      (fields as readonly string[]).includes(entry[0]),
  );

  errors.forEach(([field, text], index) =>
    setError(field, { message: text }, { shouldFocus: index === 0 }),
  );

  if (errors.length === 0) setError("root", { message });
}
