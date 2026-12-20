// One value of a page's search param, which may be repeated in the URL.
export const firstParam = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;
