// Shared by the logo pickers and the upload Server Action. The API also checks
// the PNG signature and refuses SVGs with scripts or external links.
export const COMPANY_LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const COMPANY_LOGO_TYPES = ["image/png", "image/svg+xml"];
