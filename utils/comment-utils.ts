// Shared helpers for the blog comments section.

// The comments admin token, when present, makes this browser post as the site
// author and see the pending queue. localStorage is per-origin, so it is set
// on this site separately from the admin dashboard: via its "Open blog as
// author" button (see plugins/comments-admin-token.client.ts) or the console.
export const COMMENTS_ADMIN_TOKEN_KEY = "comments_admin_token";

export const COMMENT_AUTHOR_AVATAR = "https://github.com/MrSunshyne.png";

// Soft per-name avatar tints. Literal class strings so Tailwind keeps them.
const AVATAR_TINTS = [
  "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-200",
  "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-200",
  "bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-200",
  "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-200",
  "bg-teal-100 text-teal-700 dark:bg-teal-400/15 dark:text-teal-200",
];

export function commentAvatarTint(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length]!;
}

export function commentInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const TIME_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 60 * 60 * 24 * 365],
  ["month", 60 * 60 * 24 * 30],
  ["week", 60 * 60 * 24 * 7],
  ["day", 60 * 60 * 24],
  ["hour", 60 * 60],
  ["minute", 60],
];

// "3 days ago", "yesterday", "just now".
export function commentTimeAgo(iso: string): string {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  for (const [unit, size] of TIME_UNITS) {
    if (Math.abs(seconds) >= size) {
      return relativeTime.format(Math.round(seconds / size), unit);
    }
  }
  return "just now";
}
