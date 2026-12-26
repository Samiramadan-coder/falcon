import type { Translated } from "@/types/fleet";

// The recipients file of POST /v1/portal/recipients, read and checked in the
// browser: the API takes the whole file or nothing and emails the codes at
// once, so mistakes have to show before it is sent.

export const MAX_ROWS = 1000;
export const MAX_BYTES = 1024 * 1024;

const COLUMNS = [
  "name",
  "email",
  "experience",
  "language",
  "send_on",
  "message",
] as const;
type Column = (typeof COLUMNS)[number];
const REQUIRED: Column[] = ["name", "email", "experience"];

export type Recipient = Record<Column, string> & { id: number };
export type RecipientProduct = {
  key: string;
  name: Translated;
  // The company's codes for it with nobody on them yet.
  unassigned: number;
};
// "duplicate" is the same email on an earlier row; "none" and "notEnough" are
// about the company's codes for the row's experience.
export type RecipientError =
  | Exclude<Column, "message">
  | "duplicate"
  | "none"
  | "notEnough";
export type RecipientCheck = {
  errors: RecipientError[];
  // Where a duplicate's email was first, as an index of the list.
  firstIndex?: number;
};

// RFC 4180: quoted cells may hold separators, new lines and "" for a quote.
// Excel saves with ";" in some regions, so the header decides.
function parseCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "");
  const header = source.split(/\r?\n/, 1)[0];
  const separator =
    header.split(";").length > header.split(",").length ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (source[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  row.push(cell);
  rows.push(row);
  return rows.filter((cells) => cells.some((value) => value.trim()));
}

const productKey = (value: string, products: RecipientProduct[]) => {
  const wanted = value.trim().toLowerCase();
  return (
    products.find(({ key, name }) =>
      [key, name.en, name.ar].some((item) => item.toLowerCase() === wanted),
    )?.key ?? value.trim()
  );
};

export type ParsedRecipients =
  | { ok: true; rows: Omit<Recipient, "id">[] }
  | { ok: false; error: "columns" | "empty" | "tooMany" };

export function parseRecipients(
  text: string,
  products: RecipientProduct[],
): ParsedRecipients {
  const [header, ...lines] = parseCsv(text);
  if (!header) return { ok: false, error: "empty" };
  const names = header.map((value) => value.trim().toLowerCase());
  if (REQUIRED.some((column) => !names.includes(column))) {
    return { ok: false, error: "columns" };
  }
  if (!lines.length) return { ok: false, error: "empty" };
  if (lines.length > MAX_ROWS) return { ok: false, error: "tooMany" };

  return {
    ok: true,
    rows: lines.map((cells) => {
      const value = (column: Column) =>
        (cells[names.indexOf(column)] ?? "").trim();
      return {
        name: value("name"),
        email: value("email"),
        experience: productKey(value("experience"), products),
        language: value("language").toLowerCase(),
        send_on: value("send_on"),
        message: value("message"),
      };
    }),
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isRealDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

// The cells of one row that need fixing. An empty language or date is fine:
// the next step fills it.
function rowErrors(
  row: Recipient,
  products: RecipientProduct[],
  // YYYY-MM-DD, UAE date.
  today: string,
): RecipientError[] {
  const errors: RecipientError[] = [];
  if (!row.name.trim()) errors.push("name");
  if (!EMAIL.test(row.email.trim())) errors.push("email");
  const product = products.find(({ key }) => key === row.experience);
  if (!product) errors.push("experience");
  else if (!product.unassigned) errors.push("none");
  if (row.language && !["en", "ar"].includes(row.language)) {
    errors.push("language");
  }
  if (row.send_on && (!isRealDate(row.send_on) || row.send_on < today)) {
    errors.push("send_on");
  }
  return errors;
}

// What the API would refuse, row by row, in the list's order: it takes one
// voucher per email and only experiences the company has codes left for.
export function checkRecipients(
  rows: Recipient[],
  products: RecipientProduct[],
  today: string,
): RecipientCheck[] {
  const emails = new Map<string, number>();
  const used = new Map<string, number>();

  return rows.map((row, index) => {
    const errors = rowErrors(row, products, today);

    const email = row.email.trim().toLowerCase();
    const firstIndex = email ? emails.get(email) : undefined;
    if (firstIndex !== undefined) errors.push("duplicate");
    else if (email) emails.set(email, index);

    const product = products.find(({ key }) => key === row.experience);
    if (product?.unassigned) {
      const count = (used.get(product.key) ?? 0) + 1;
      used.set(product.key, count);
      if (count > product.unassigned) errors.push("notEnough");
    }
    return { errors, firstIndex };
  });
}

const cell = (value: string) =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export const recipientsCsv = (rows: Omit<Recipient, "id">[]) =>
  [
    COLUMNS.join(","),
    ...rows.map((row) => COLUMNS.map((name) => cell(row[name])).join(",")),
  ].join("\r\n");
