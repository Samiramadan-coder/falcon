type FormValue =
  | string
  | number
  | boolean
  | Date
  | Blob
  | null
  | undefined
  | FormValue[]
  | { [key: string]: FormValue };

function append(formData: FormData, key: string, value: FormValue) {
  if (value === null || value === undefined) return;

  if (value instanceof Blob) {
    formData.append(key, value);
  } else if (value instanceof Date) {
    formData.append(key, value.toISOString());
  } else if (typeof value === "boolean") {
    // Laravel's `boolean` rule accepts "1"/"0" but not "true"/"false".
    formData.append(key, value ? "1" : "0");
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const isNested =
        typeof item === "object" &&
        item !== null &&
        !(item instanceof Blob) &&
        !(item instanceof Date);
      append(formData, isNested ? `${key}[${index}]` : `${key}[]`, item);
    });
  } else if (typeof value === "object") {
    for (const [childKey, child] of Object.entries(value)) {
      append(formData, `${key}[${childKey}]`, child);
    }
  } else {
    formData.append(key, String(value));
  }
}

// Builds multipart form data from a plain object. Files and blobs are kept
// as-is, arrays become `key[]`, nested objects become `key[child]`, and
// null/undefined values are skipped.
export function toFormData(values: Record<string, FormValue>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    append(formData, key, value);
  }
  return formData;
}
