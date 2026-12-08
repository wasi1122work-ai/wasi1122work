// RESCUE WORKSPACE 1122 — shared constants.
// Kept in lib (not in page/route modules) because Next.js only allows
// specific exports from route and page files.

/** Maximum size of a single uploaded file (25 MB). Enforced server-side (413) and client-side. */
export const MAX_FILE_BYTES = 25 * 1024 * 1024;

/** Name of the httpOnly session cookie ("token.signature"). */
export const SESSION_COOKIE = "rw1122_session";

/** Maximum number of items the media list endpoint returns by default. */
export const DEFAULT_LIST_LIMIT = 100;

/** Maximum number of items the media list endpoint can return in one call. */
export const MAX_LIST_LIMIT = 5000;
