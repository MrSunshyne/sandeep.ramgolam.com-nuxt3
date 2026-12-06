// Mirrors the comments-worker API contract (comments-worker/README.md)
export type PublicComment = {
  id: number;
  author_name: string; // already coalesced to 'Anonymous' by the API
  body: string;
  parent_id: number | null; // one level of threading
  is_author: boolean; // posted with the admin token — site author's badge
  created_at: string; // ISO-8601
};

// A place the post was shared (entered in the comments admin).
export type PublicShare = {
  id: number;
  platform: "linkedin" | "x" | "facebook" | "other";
  url: string;
  comment_count: number | null; // as last entered; null = not shown
};

export type PublicCommentsResponse = {
  slug: string;
  count: number;
  comments: PublicComment[];
  shares: PublicShare[];
};

export type CommentSubmission = {
  slug: string;
  author_name?: string;
  body: string;
  turnstile_token: string;
  website: string; // honeypot — always ''
  form_started_at: number; // epoch ms of first form interaction
  parent_id?: number; // reply target (approved top-level comment)
  // Email opt-ins; `email` is sent only when one of them is true.
  email?: string;
  notify_replies?: boolean;
  subscribe_posts?: boolean;
};

// A subscriber's own settings, read with the token from their email links.
export type SubscriptionPrefs = {
  email: string;
  status: "pending" | "active" | "unsubscribed";
  wants_posts: boolean;
  wants_replies: boolean;
  pending_posts: boolean; // asked for posts, not confirmed yet
};

export type BlogPost = {
  title: string;
  slug: string;
  feature_image?: string;
  og_image?: string;
  date: Date | string;
  custom_excerpt?: string;
  featured?: string | number;
  type?: "post" | "page";
  indexable?: boolean;
  status?: "published" | "draft";
  visibility?: "public" | "private";
  body?: {
    type?: string;
    value?: unknown[];
    children?: unknown[];
  };
};
