// Shared helpers for the blog comments section.
import type { PublicShare } from "@/types";

// The comments admin token, when present, makes this browser post as the site
// author and see the pending queue. localStorage is per-origin, so it is set
// on this site separately from the admin dashboard: via its "Open blog as
// author" button (see plugins/comments-admin-token.client.ts) or the console.
export const COMMENTS_ADMIN_TOKEN_KEY = "comments_admin_token";

// A visitor's email, remembered after they ask for emails once (comment form
// or subscribe form) so they don't retype it.
export const COMMENTS_EMAIL_KEY = "comments_email";

export const COMMENT_AUTHOR_AVATAR = "https://github.com/MrSunshyne.png";

// Brand marks (Simple Icons paths) for share links.
export const SHARE_BRANDS = {
  linkedin: {
    name: "LinkedIn",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
  x: {
    name: "X",
    path: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  },
  facebook: {
    name: "Facebook",
    path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  },
};

// "LinkedIn", or the site's hostname for other links.
export function shareName(share: PublicShare): string {
  if (share.platform !== "other") return SHARE_BRANDS[share.platform].name;
  return new URL(share.url).hostname.replace(/^www\./, "");
}

const compactNumber = new Intl.NumberFormat("en", { notation: "compact" });

// "1 comment", "42 comments", "1.2K comments".
export function commentCountLabel(count: number): string {
  return `${compactNumber.format(count)} comment${count === 1 ? "" : "s"}`;
}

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
