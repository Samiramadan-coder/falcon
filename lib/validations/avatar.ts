// Shared by the profile photo picker and the upload Server Action.
// The API takes jpg, png or webp up to 5 MB (POST /me/avatar).
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
