type Translator = {
  (key: never): string;
  has(key: never): boolean;
};

// The translation of a key built from an API value (a status, a reason…), or
// `fallback` for a value that isn't translated yet.
export const translateOr = (t: Translator, key: string, fallback: string) =>
  t.has(key as never) ? t(key as never) : fallback;
