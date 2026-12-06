<script setup lang="ts">
import { createReusableTemplate } from "@vueuse/core";
import type {
  CommentSubmission,
  PublicComment,
  PublicCommentsResponse,
  PublicShare,
} from "@/types";

const props = defineProps<{ slug: string }>();

const config = useRuntimeConfig();
const apiBase = config.public.commentsApiUrl;

// Remembered display name for author comments (same key as the admin dashboard).
const AUTHOR_NAME_KEY = "comments_author_name";

type DisplayComment = PublicComment & { pending?: boolean };

const comments = ref<DisplayComment[]>([]);
// Where the post was shared on social media ("Also discussed on").
const shares = ref<PublicShare[]>([]);
const loading = ref(true);
const loadFailed = ref(false);

// Best-effort admin extra: when the moderator's token is in localStorage,
// pending comments show inline with a badge. No token → no admin request.
async function loadPendingAsAdmin(): Promise<DisplayComment[]> {
  const token = localStorage.getItem(COMMENTS_ADMIN_TOKEN_KEY);
  if (!token) return [];
  try {
    const res = await $fetch<{
      comments: Array<PublicComment & { author_name: string | null }>;
    }>(`${apiBase}/api/admin/comments`, {
      query: { status: "pending", slug: props.slug },
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.comments.map((c) => ({
      id: c.id,
      author_name: c.author_name ?? "Anonymous",
      body: c.body,
      parent_id: c.parent_id,
      is_author: !!c.is_author,
      created_at: c.created_at,
      pending: true,
    }));
  } catch {
    return []; // stale token or offline — never break the public list
  }
}

// Commenters keep seeing their own not-yet-approved comments (remembered in
// localStorage) so a pending comment doesn't look like it silently vanished.
const MINE_KEY = "comments_mine";
const MINE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 60; // stop showing after 60 days

function readMine(): DisplayComment[] {
  try {
    const store = JSON.parse(localStorage.getItem(MINE_KEY) ?? "{}");
    const entries: DisplayComment[] = store[props.slug] ?? [];
    return entries.filter(
      (c) => Date.now() - new Date(c.created_at).getTime() < MINE_MAX_AGE_MS,
    );
  } catch {
    return [];
  }
}

function writeMine(entries: DisplayComment[]) {
  try {
    const store = JSON.parse(localStorage.getItem(MINE_KEY) ?? "{}");
    if (entries.length) store[props.slug] = entries;
    else Reflect.deleteProperty(store, props.slug);
    localStorage.setItem(MINE_KEY, JSON.stringify(store));
  } catch {
    // storage unavailable (private mode etc.) — feature degrades gracefully
  }
}

function sortByDate(list: DisplayComment[]): DisplayComment[] {
  return [...list].sort((a, b) => a.created_at.localeCompare(b.created_at));
}

async function loadComments() {
  loading.value = true;
  loadFailed.value = false;
  try {
    const [res, adminPending] = await Promise.all([
      $fetch<PublicCommentsResponse>(`${apiBase}/api/comments/${props.slug}`),
      loadPendingAsAdmin(),
    ]);
    // Own comments that got approved (or that the admin view already covers)
    // no longer need the local copy.
    const approvedIds = new Set(res.comments.map((c) => c.id));
    const mine = readMine();
    const stillPending = mine.filter((c) => !approvedIds.has(c.id));
    if (stillPending.length !== mine.length) writeMine(stillPending);
    const adminIds = new Set(adminPending.map((c) => c.id));
    const mineToShow = stillPending
      .filter((c) => !adminIds.has(c.id))
      .map((c) => ({ ...c, pending: true }));
    shares.value = res.shares ?? [];
    comments.value = sortByDate([
      ...res.comments,
      ...adminPending,
      ...mineToShow,
    ]);
  } catch {
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}

// One level of threading: replies nest under their parent; a reply whose
// parent isn't visible (e.g. parent deleted) falls back to top level.
type CommentThread = { comment: DisplayComment; replies: DisplayComment[] };

const threads = computed<CommentThread[]>(() => {
  const topLevel = new Map<number, CommentThread>();
  const orphans: DisplayComment[] = [];
  for (const comment of comments.value) {
    if (comment.parent_id === null) {
      topLevel.set(comment.id, { comment, replies: [] });
    }
  }
  for (const comment of comments.value) {
    if (comment.parent_id === null) continue;
    const parent = topLevel.get(comment.parent_id);
    if (parent) parent.replies.push(comment);
    else orphans.push(comment);
  }
  return [
    ...topLevel.values(),
    ...orphans.map((comment) => ({ comment, replies: [] })),
  ];
});

const publicCount = computed(
  () => comments.value.filter((c) => !c.pending).length,
);

// Fetch lazily — only when the reader actually scrolls near the comments —
// so plain pageviews never hit the API.
const sectionEl = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;

// Reply emails link to #comment-<id>: load right away, then scroll to it.
const highlightId = ref<number | null>(null);

async function revealLinkedComment(id: number) {
  await nextTick();
  const el = document.getElementById(`comment-${id}`);
  if (!el) return;
  highlightId.value = id;
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  setTimeout(() => {
    if (highlightId.value === id) highlightId.value = null;
  }, 3000);
}

onMounted(() => {
  isAdmin.value = !!localStorage.getItem(COMMENTS_ADMIN_TOKEN_KEY);
  if (isAdmin.value)
    authorName.value = localStorage.getItem(AUTHOR_NAME_KEY) ?? "";
  else email.value = localStorage.getItem(COMMENTS_EMAIL_KEY) ?? "";
  if (/Mac|iPhone|iPad/.test(navigator.userAgent)) shortcutKey.value = "⌘";
  const linked = /^#comment-(\d+)$/.exec(location.hash)?.[1];
  if (linked) {
    loadComments().then(() => revealLinkedComment(Number(linked)));
    return;
  }
  if (!sectionEl.value || !("IntersectionObserver" in window)) {
    loadComments();
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer?.disconnect();
        observer = null;
        loadComments();
      }
    },
    { rootMargin: "300px" },
  );
  observer.observe(sectionEl.value);
});

onUnmounted(() => observer?.disconnect());

const authorName = ref("");
const body = ref("");
const website = ref(""); // honeypot — humans never see the field
const formStartedAt = ref(0);
const submitting = ref(false);
const submitted = ref(false);
const submitError = ref("");
const replyTo = ref<DisplayComment | null>(null);
// The admin token is in this browser: comments post as the site author.
const isAdmin = ref(false);
const bodyEl = ref<HTMLTextAreaElement | null>(null);
// Optional email opt-ins (visitors only). The address is only sent when a box
// is ticked, and needs confirming once before any email goes out.
const notifyReplies = ref(false);
const subscribePosts = ref(false);
const email = ref("");
const wantsEmail = computed(() => notifyReplies.value || subscribePosts.value);
// The submitted comment asked for emails: the success notice mentions confirming.
const optedIn = ref(false);

// The form is defined once and rendered either at the bottom (new comment) or
// inside the thread being replied to, where the reply will appear.
const [DefineComposer, ReuseComposer] = createReusableTemplate();

async function startReply(comment: DisplayComment) {
  replyTo.value = comment;
  await nextTick(); // the form has moved into the thread
  bodyEl.value?.scrollIntoView({ block: "center", behavior: "smooth" });
  bodyEl.value?.focus({ preventScroll: true });
}

function cancelReply() {
  replyTo.value = null;
}

const BODY_MAX = 4000;
const canSubmit = computed(
  () =>
    !submitting.value &&
    body.value.trim().length >= 2 &&
    (isAdmin.value || !wantsEmail.value || email.value.trim() !== ""),
);

// Cmd/Ctrl+Enter posts from the textarea.
function submitFromKeyboard() {
  if (canSubmit.value) submit();
}
const shortcutKey = ref("Ctrl");

const turnstileEl = ref<HTMLElement | null>(null);
const { preload, getToken, reset } = useTurnstile(turnstileEl);

function onFormInteraction() {
  if (!formStartedAt.value) formStartedAt.value = Date.now();
  // The author path never runs Turnstile — don't load its script for nothing.
  if (!isAdmin.value) preload();
}

function friendlyError(error: unknown): string {
  const data = (error as { data?: { error?: string; message?: string } })?.data;
  switch (data?.error) {
    case "rate_limited":
      return "You're commenting a bit fast — try again in a minute.";
    case "too_fast":
      return "That was quick! Give it a second and try again.";
    case "turnstile_failed":
      return "We couldn't verify you're human. Please try again.";
    case "validation_failed":
      return data?.message ?? "Please check your comment and try again.";
    default:
      return "Something went wrong — please try again.";
  }
}

// The author's comments are published immediately, so the form stays open for
// answering more comments; a visitor's form is replaced by a notice.
const authorPosted = ref(false);
// A visitor's reply can be auto-approved: then the notice says it's live.
const submittedLive = ref(false);

async function submit() {
  if (submitting.value) return;
  submitting.value = true;
  submitError.value = "";
  authorPosted.value = false;
  try {
    // The site author's comments are vouched for by the admin token instead
    // of Turnstile, and get published immediately.
    const adminToken = localStorage.getItem(COMMENTS_ADMIN_TOKEN_KEY);
    const token = adminToken ? "" : await getToken();
    const sendEmail = !adminToken && wantsEmail.value;
    const submission: CommentSubmission = {
      slug: props.slug,
      author_name: authorName.value.trim() || undefined,
      body: body.value,
      turnstile_token: token,
      website: website.value,
      form_started_at: formStartedAt.value,
      parent_id: replyTo.value?.id,
      ...(sendEmail && {
        email: email.value.trim(),
        notify_replies: notifyReplies.value,
        subscribe_posts: subscribePosts.value,
      }),
    };
    const created = await $fetch<{
      id: number;
      status: "pending" | "approved";
    }>(`${apiBase}/api/comments`, {
      method: "POST",
      body: submission,
      headers: adminToken
        ? { Authorization: `Bearer ${adminToken}` }
        : undefined,
    });
    // Visitor replies that pass the spam checks are approved straight away.
    const approved = created.status === "approved";
    const mineComment: DisplayComment = {
      id: created.id,
      author_name: authorName.value.trim() || "Anonymous",
      body: body.value.trim(),
      parent_id: replyTo.value?.id ?? null,
      is_author: !!adminToken,
      created_at: new Date().toISOString(),
      pending: !approved,
    };
    comments.value = sortByDate([...comments.value, mineComment]);
    if (adminToken) {
      localStorage.setItem(AUTHOR_NAME_KEY, authorName.value.trim());
      body.value = "";
      replyTo.value = null;
      authorPosted.value = true;
    } else {
      if (!approved) writeMine([...readMine(), mineComment]);
      if (sendEmail)
        localStorage.setItem(COMMENTS_EMAIL_KEY, email.value.trim());
      optedIn.value = sendEmail;
      submittedLive.value = approved;
      submitted.value = true;
    }
  } catch (error) {
    reset();
    submitError.value = friendlyError(error);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section
    ref="sectionEl"
    class="comments-section mt-6 mb-24"
    aria-labelledby="comments-heading"
  >
    <DefineComposer>
      <div
        v-if="submitted"
        class="success-card flex items-start gap-3 rounded-2xl border px-5 py-4"
        role="status"
      >
        <Icon
          name="solar:check-circle-linear"
          class="w-6 h-6 shrink-0 mt-0.5"
        />
        <div>
          <p class="m-0 font-semibold">
            {{
              submittedLive ? "Your reply is live!" : "Thanks for your comment!"
            }}
          </p>
          <p class="m-0 mt-0.5 text-sm opacity-85">
            {{
              submittedLive
                ? "Thanks for joining the conversation."
                : "It's waiting for approval and will show up here for everyone soon."
            }}
          </p>
          <p v-if="optedIn" class="m-0 mt-2 text-sm opacity-85">
            If it's your first time asking for emails, check your inbox for a
            confirmation link.
          </p>
        </div>
      </div>

      <form
        v-else
        class="composer relative rounded-2xl p-4 sm:p-6"
        @focusin="onFormInteraction"
        @submit.prevent="submit"
      >
        <svg
          class="composer-sketch pointer-events-none absolute -inset-[2px] w-[calc(100%+4px)] h-[calc(100%+4px)]"
          viewBox="0 0 800 400"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M18 5 Q8 4 5 11 Q2 18 4 32 L4 90 Q2 175 5 260 T4 372 Q3 390 11 394 Q19 398 36 396 L150 397 Q310 394 470 397 T768 395 Q788 396 793 389 Q798 382 796 365 L797 270 Q794 185 797 105 T795 26 Q797 11 789 6 Q781 2 764 4 L640 5 Q480 2 320 5 T40 4 Q25 4 18 5 Z"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            vector-effect="non-scaling-stroke"
          />
        </svg>

        <div class="relative flex flex-col gap-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="comments-title m-0 text-lg font-bold">
              {{ replyTo ? "Write a reply" : "Join the conversation" }}
            </p>
            <span
              v-if="isAdmin"
              class="author-mode inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
            >
              <Icon name="solar:pen-2-linear" class="w-3.5 h-3.5" />
              Posting as the author · published instantly
            </span>
          </div>

          <div
            v-if="replyTo"
            class="reply-context flex items-start gap-3 rounded-[0.75rem] border-l-[3px] px-3 py-2 text-sm"
          >
            <Icon name="solar:reply-linear" class="w-4 h-4 mt-0.5 shrink-0" />
            <div class="min-w-0 flex-1">
              <p class="m-0">
                Replying to
                <span class="font-semibold">{{ replyTo.author_name }}</span>
              </p>
              <p class="reply-excerpt m-0 truncate">{{ replyTo.body }}</p>
            </div>
            <button
              type="button"
              class="reply-cancel shrink-0 rounded-full p-1 transition-colors"
              aria-label="Cancel reply"
              @click="cancelReply"
            >
              <Icon name="solar:close-circle-linear" class="w-5 h-5" />
            </button>
          </div>

          <div class="flex items-center gap-3">
            <div class="relative w-9 h-9 shrink-0" aria-hidden="true">
              <img
                v-if="isAdmin"
                :src="COMMENT_AUTHOR_AVATAR"
                alt=""
                class="w-full h-full rounded-full object-cover block"
              />
              <div
                v-else
                class="w-full h-full rounded-full grid place-items-center text-sm font-bold"
                :class="commentAvatarTint(authorName.trim() || 'Anonymous')"
              >
                <template v-if="authorName.trim()">
                  {{ commentInitial(authorName) }}
                </template>
                <Icon v-else name="solar:user-linear" class="w-1/2 h-1/2" />
              </div>
            </div>
            <input
              v-model="authorName"
              type="text"
              maxlength="50"
              placeholder="Your name (optional)"
              aria-label="Your name (optional)"
              autocomplete="nickname"
              class="field flex-1 min-w-0 rounded-[0.75rem] border px-3.5 py-2"
            />
          </div>

          <textarea
            ref="bodyEl"
            v-model="body"
            required
            :maxlength="BODY_MAX"
            rows="4"
            :aria-label="
              replyTo ? `Reply to ${replyTo.author_name}` : 'Comment'
            "
            :placeholder="
              replyTo
                ? `Reply to ${replyTo.author_name}…`
                : 'What did you think?'
            "
            class="field comment-textarea w-full rounded-[0.75rem] border px-3.5 py-3"
            @keydown.meta.enter.prevent="submitFromKeyboard"
            @keydown.ctrl.enter.prevent="submitFromKeyboard"
          />
          <input
            v-model="website"
            class="comments-hp"
            type="text"
            name="website"
            tabindex="-1"
            autocomplete="off"
            aria-hidden="true"
          />
          <div v-if="!isAdmin" class="email-optins flex flex-col gap-2 text-sm">
            <label class="optin inline-flex items-start gap-2.5 cursor-pointer">
              <input
                v-model="notifyReplies"
                type="checkbox"
                class="optin-box mt-0.5 shrink-0"
              />
              <span>Email me when someone replies</span>
            </label>
            <label class="optin inline-flex items-start gap-2.5 cursor-pointer">
              <input
                v-model="subscribePosts"
                type="checkbox"
                class="optin-box mt-0.5 shrink-0"
              />
              <span>Also send me Sandeep's new posts and projects</span>
            </label>
            <div v-if="wantsEmail" class="flex flex-col gap-1.5 sm:pl-[1.6rem]">
              <input
                v-model="email"
                type="email"
                required
                maxlength="254"
                placeholder="you@example.com"
                aria-label="Your email"
                autocomplete="email"
                class="field w-full sm:max-w-sm rounded-[0.75rem] border px-3.5 py-2"
              />
              <p class="comments-subtitle m-0 text-xs">
                One confirmation email. Never shown publicly. Unsubscribe
                anytime.
              </p>
            </div>
          </div>
          <div ref="turnstileEl" />

          <p
            v-if="submitError"
            class="error-text m-0 flex items-center gap-2 text-sm"
            role="alert"
          >
            <Icon name="solar:danger-circle-linear" class="w-4 h-4 shrink-0" />
            {{ submitError }}
          </p>

          <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="comments-subtitle m-0 text-xs tabular-nums">
              <span v-if="body.length > BODY_MAX - 500">
                {{ BODY_MAX - body.length }} characters left
              </span>
              <span v-else class="hidden sm:inline">
                <kbd class="font-sans">{{ shortcutKey }}</kbd> +
                <kbd class="font-sans">Enter</kbd> to post
              </span>
            </p>
            <div class="flex items-center gap-3">
              <span
                v-if="authorPosted"
                class="posted-text inline-flex items-center gap-1 text-sm font-medium"
                role="status"
              >
                <Icon name="solar:check-circle-linear" class="w-4 h-4" />
                Posted
              </span>
              <button
                type="submit"
                :disabled="!canSubmit"
                class="submit-button inline-flex items-center gap-2 rounded-full px-5 py-2 font-bold transition-all disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Icon
                  :name="
                    submitting ? 'solar:refresh-linear' : 'solar:plain-2-linear'
                  "
                  class="w-4 h-4"
                  :class="{ 'animate-spin': submitting }"
                />
                {{
                  submitting
                    ? "Posting…"
                    : replyTo
                      ? "Post reply"
                      : "Post comment"
                }}
              </button>
            </div>
          </div>
        </div>
      </form>
    </DefineComposer>

    <div class="comments-divider mb-10" aria-hidden="true">
      <svg
        class="w-full h-3 block"
        viewBox="0 0 800 12"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M2 7 Q95 3.5 190 6.5 T380 5.5 Q485 8 590 5 T798 6.5"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
    </div>

    <header class="mb-8">
      <h2
        id="comments-heading"
        class="comments-title flex items-baseline gap-3 m-0 text-2xl sm:text-[1.75rem] font-black tracking-tight"
      >
        Comments
        <span
          v-if="!loading && publicCount"
          class="comments-count text-lg font-semibold tabular-nums"
        >
          {{ publicCount }}
        </span>
      </h2>
      <p class="comments-subtitle mt-1.5 mb-0 text-sm">
        Thoughts, corrections and questions welcome. Comments appear once
        approved.
      </p>
    </header>

    <div v-if="!loading && shares.length" class="mb-8">
      <p class="comments-subtitle m-0 mb-2.5 text-sm font-medium">
        Also discussed on
      </p>
      <ul class="list-none m-0 p-0 flex flex-wrap gap-2">
        <li v-for="share in shares" :key="share.id">
          <a
            :href="share.url"
            target="_blank"
            rel="noopener"
            class="share-pill inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors"
            :class="`share-${share.platform}`"
          >
            <svg
              v-if="share.platform !== 'other'"
              class="share-icon w-4 h-4"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path :d="SHARE_BRANDS[share.platform].path" />
            </svg>
            <Icon v-else name="solar:link-linear" class="share-icon w-4 h-4" />
            {{ shareName(share) }}
            <span v-if="share.comment_count" class="share-count font-normal">
              · {{ commentCountLabel(share.comment_count) }}
            </span>
            <Icon
              name="solar:arrow-right-up-linear"
              class="w-3.5 h-3.5 opacity-60"
            />
          </a>
        </li>
      </ul>
    </div>

    <div v-if="loading" class="flex flex-col gap-6" aria-hidden="true">
      <div v-for="n in 2" :key="n" class="skeleton-row flex gap-4">
        <div class="skeleton-block w-10 h-10 rounded-full shrink-0" />
        <div
          class="skeleton-block flex-1 h-20 rounded-2xl rounded-tl-[0.375rem]"
        />
      </div>
    </div>

    <div
      v-else-if="loadFailed"
      class="status-card flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm"
    >
      <Icon name="solar:cloud-cross-linear" class="w-5 h-5 shrink-0" />
      <span class="flex-1">Couldn't load comments.</span>
      <button
        class="font-semibold underline underline-offset-4"
        type="button"
        @click="loadComments"
      >
        Try again
      </button>
    </div>

    <div
      v-else-if="comments.length === 0"
      class="empty-state flex flex-col items-center text-center py-6"
    >
      <div class="empty-icon relative w-14 h-14 grid place-items-center mb-3">
        <Icon name="solar:chat-round-dots-linear" class="w-7 h-7" />
        <svg
          class="absolute inset-0 w-full h-full"
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M22 3 C31 2.5 40 9 41 20 C42 32 33 41.5 21 41 C10 40.5 2.5 32 3 21 C3.5 10 12 3.5 22 3 Z"
            stroke="currentColor"
            stroke-width="1.25"
            stroke-linecap="round"
          />
        </svg>
      </div>
      <p class="comments-title m-0 font-semibold">No comments yet</p>
      <p class="comments-subtitle m-0 mt-0.5 text-sm">
        Start the conversation below.
      </p>
    </div>

    <ol v-else class="list-none m-0 p-0 flex flex-col gap-7">
      <li v-for="thread in threads" :key="thread.comment.id">
        <BlogCommentItem
          :id="`comment-${thread.comment.id}`"
          :class="{ 'comment-highlight': highlightId === thread.comment.id }"
          :comment="thread.comment"
          :can-reply="!thread.comment.pending && !submitted"
          @reply="startReply"
        />

        <div
          v-if="thread.replies.length || replyTo?.id === thread.comment.id"
          class="thread-replies relative mt-4 ml-5 pl-5 sm:pl-7"
        >
          <svg
            class="thread-line absolute left-0 top-0 h-full w-3 -translate-x-1/2"
            viewBox="0 0 12 200"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 0 Q3 50 6 100 T6 196"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              vector-effect="non-scaling-stroke"
            />
          </svg>
          <ol
            v-if="thread.replies.length"
            class="list-none m-0 p-0 flex flex-col gap-4"
          >
            <li v-for="reply in thread.replies" :key="reply.id">
              <BlogCommentItem
                :id="`comment-${reply.id}`"
                :class="{ 'comment-highlight': highlightId === reply.id }"
                :comment="reply"
                compact
              />
            </li>
          </ol>
          <!-- The reply form sits where the reply will appear. -->
          <div
            v-if="replyTo?.id === thread.comment.id"
            :class="{ 'mt-4': thread.replies.length }"
          >
            <ReuseComposer />
          </div>
        </div>
      </li>
    </ol>

    <div v-if="!replyTo" class="mt-10">
      <ReuseComposer />
    </div>
    <button
      v-else-if="!submitted"
      type="button"
      class="new-comment-button hand-drawn-underline-group mt-10 inline-flex items-center gap-2 text-sm font-medium transition-colors"
      @click="cancelReply"
    >
      <Icon name="solar:pen-new-square-linear" class="w-4 h-4" />
      <span class="hand-drawn-underline-hover"
        >Write a new comment instead</span
      >
    </button>
  </section>
</template>

<style scoped>
.comments-divider {
  color: rgb(156 163 175 / 0.55);
}

.comments-title {
  color: #111827;
}

.comments-count,
.comments-subtitle {
  color: #6b7280;
}

.skeleton-block {
  background-color: rgb(243 244 246);
  animation: comments-pulse 1.6s ease-in-out infinite;
}

.skeleton-row:nth-child(2) .skeleton-block {
  animation-delay: 0.2s;
}

@keyframes comments-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.45;
  }
}

.share-pill {
  color: #111827;
  background-color: #ffffff;
  border-color: rgb(229 231 235);
  text-decoration: none;
}

.share-pill:hover {
  border-color: currentColor;
}

.share-count {
  color: #6b7280;
}

.share-linkedin .share-icon {
  color: #0a66c2;
}

.share-facebook .share-icon {
  color: #0866ff;
}

.share-other .share-icon {
  color: #6b7280;
}

.status-card {
  color: #4b5563;
  background-color: rgb(249 250 251);
  border-color: rgb(229 231 235);
}

.empty-icon {
  color: rgb(156 163 175);
}

.thread-line {
  color: rgb(209 213 219);
}

.success-card {
  color: #065f46;
  background-color: rgb(236 253 245);
  border-color: rgb(167 243 208);
}

.composer {
  background-color: #ffffff;
}

.composer-sketch {
  color: rgb(156 163 175 / 0.65);
  transition: color 0.25s ease;
}

.composer:focus-within .composer-sketch {
  color: #3b82f6;
}

.author-mode {
  color: #1d4ed8;
  background-color: rgb(219 234 254);
}

.reply-context {
  color: #374151;
  background-color: rgb(239 246 255);
  border-color: #3b82f6;
}

.reply-excerpt {
  color: #6b7280;
}

.reply-cancel,
.new-comment-button {
  color: #6b7280;
}

.new-comment-button:hover {
  color: #111827;
}

.reply-cancel:hover {
  color: #111827;
  background-color: rgb(0 0 0 / 0.05);
}

.field {
  color: #111827;
  background-color: rgb(249 250 251);
  border-color: rgb(229 231 235);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease;
}

.field::placeholder {
  color: #9ca3af;
}

.field:focus {
  outline: none;
  background-color: #ffffff;
  border-color: rgb(59 130 246 / 0.6);
  box-shadow: 0 0 0 3px rgb(59 130 246 / 0.15);
}

.comment-textarea {
  min-height: 7.5rem;
  max-height: 24rem;
  resize: vertical;
  field-sizing: content;
  line-height: 1.6;
}

.error-text {
  color: #dc2626;
}

.optin {
  color: #374151;
}

.optin-box {
  width: 1rem;
  height: 1rem;
  accent-color: #2563eb;
}

.comment-highlight {
  --flash: rgb(59 130 246 / 0.12);
  border-radius: 0.75rem;
  scroll-margin: 6rem 0;
  animation: comment-flash 3s ease-out;
}

@keyframes comment-flash {
  0%,
  40% {
    background-color: var(--flash);
    box-shadow: 0 0 0 8px var(--flash);
  }
  100% {
    background-color: transparent;
    box-shadow: 0 0 0 8px transparent;
  }
}

.posted-text {
  color: #047857;
}

kbd {
  padding: 0.05rem 0.35rem;
  border-radius: 0.3rem;
  border: 1px solid rgb(209 213 219);
  font-size: 0.7rem;
}

.submit-button {
  color: #ffffff;
  background-color: #111827;
}

.submit-button:not(:disabled):hover {
  background-color: #1d4ed8;
  transform: translateY(-1px);
}

.submit-button:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

/* Dark */
html.dark .comments-divider {
  color: rgb(148 163 184 / 0.35);
}

html.dark .comments-title {
  color: #f8fafc;
}

html.dark .comments-count,
html.dark .comments-subtitle,
html.dark .reply-excerpt,
html.dark .reply-cancel,
html.dark .new-comment-button {
  color: #94a3b8;
}

html.dark .new-comment-button:hover {
  color: #f8fafc;
}

html.dark .skeleton-block {
  background-color: rgb(30 41 59 / 0.7);
}

html.dark .share-pill {
  color: #e2e8f0;
  background-color: rgb(30 41 59 / 0.45);
  border-color: rgb(51 65 85 / 0.6);
}

html.dark .share-count,
html.dark .share-other .share-icon {
  color: #94a3b8;
}

html.dark .share-linkedin .share-icon {
  color: #4c9ce8;
}

html.dark .share-facebook .share-icon {
  color: #4c8dff;
}

html.dark .status-card {
  color: #cbd5e1;
  background-color: rgb(30 41 59 / 0.45);
  border-color: rgb(51 65 85 / 0.6);
}

html.dark .empty-icon {
  color: #64748b;
}

html.dark .thread-line {
  color: rgb(71 85 105 / 0.8);
}

html.dark .success-card {
  color: #a7f3d0;
  background-color: rgb(16 185 129 / 0.1);
  border-color: rgb(52 211 153 / 0.25);
}

html.dark .composer {
  background-color: rgb(15 23 42 / 0.55);
}

html.dark .composer-sketch {
  color: rgb(148 163 184 / 0.4);
}

html.dark .composer:focus-within .composer-sketch {
  color: #38bdf8;
}

html.dark .author-mode {
  color: #bae6fd;
  background-color: rgb(14 165 233 / 0.15);
}

html.dark .reply-context {
  color: #cbd5e1;
  background-color: rgb(14 165 233 / 0.08);
  border-color: #38bdf8;
}

html.dark .reply-cancel:hover {
  color: #f8fafc;
  background-color: rgb(255 255 255 / 0.08);
}

html.dark .field {
  color: #e2e8f0;
  background-color: rgb(2 6 23 / 0.45);
  border-color: rgb(51 65 85 / 0.8);
}

html.dark .field::placeholder {
  color: #64748b;
}

html.dark .field:focus {
  background-color: rgb(2 6 23 / 0.65);
  border-color: rgb(56 189 248 / 0.55);
  box-shadow: 0 0 0 3px rgb(56 189 248 / 0.15);
}

html.dark .error-text {
  color: #f87171;
}

html.dark .optin {
  color: #cbd5e1;
}

html.dark .optin-box {
  accent-color: #38bdf8;
}

html.dark .comment-highlight {
  --flash: rgb(56 189 248 / 0.14);
}

html.dark .posted-text {
  color: #6ee7b7;
}

html.dark kbd {
  border-color: rgb(71 85 105);
}

html.dark .submit-button {
  color: #0f172a;
  background-color: #f1f5f9;
}

html.dark .submit-button:not(:disabled):hover {
  background-color: #7dd3fc;
}

/* Sepia */
html.sepia .comments-divider,
html.sepia .composer-sketch,
html.sepia .thread-line {
  color: rgb(92 73 50 / 0.45);
}

html.sepia .comments-title {
  color: #2c2013;
}

html.sepia .comments-count,
html.sepia .comments-subtitle,
html.sepia .reply-excerpt,
html.sepia .reply-cancel,
html.sepia .new-comment-button,
html.sepia .empty-icon {
  color: #756045;
}

html.sepia .skeleton-block,
html.sepia .status-card {
  background-color: #e8dec6;
}

html.sepia .share-pill {
  color: #2c2013;
  background-color: #ece2cb;
  border-color: rgb(92 73 50 / 0.25);
}

html.sepia .share-count,
html.sepia .share-other .share-icon {
  color: #756045;
}

html.sepia .composer {
  background-color: #f1e7d0;
}

html.sepia .composer:focus-within .composer-sketch {
  color: #8b4513;
}

html.sepia .author-mode {
  color: #f1e7d0;
  background-color: #8b4513;
}

html.sepia .reply-context {
  color: #433422;
  background-color: #e8dec6;
  border-color: #8b4513;
}

html.sepia .field {
  color: #2c2013;
  background-color: #f6efdd;
  border-color: rgb(92 73 50 / 0.25);
}

html.sepia .field::placeholder {
  color: #9a8466;
}

html.sepia .field:focus {
  border-color: rgb(139 69 19 / 0.55);
  box-shadow: 0 0 0 3px rgb(139 69 19 / 0.15);
}

html.sepia .optin {
  color: #433422;
}

html.sepia .optin-box {
  accent-color: #8b4513;
}

html.sepia .comment-highlight {
  --flash: rgb(139 69 19 / 0.12);
}

html.sepia .submit-button {
  color: #f1e7d0;
  background-color: #2c2013;
}

html.sepia .submit-button:not(:disabled):hover {
  background-color: #8b4513;
}

@media (prefers-reduced-motion: reduce) {
  .skeleton-block,
  .comment-highlight {
    animation: none;
  }

  .submit-button:not(:disabled):hover {
    transform: none;
  }
}

/* Honeypot: off-screen but not display:none, which naive bots skip */
.comments-hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  opacity: 0;
}
</style>
