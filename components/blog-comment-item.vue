<script setup lang="ts">
import type { PublicComment } from "@/types";

type DisplayComment = PublicComment & { pending?: boolean };

const props = defineProps<{
  comment: DisplayComment;
  canReply?: boolean;
  compact?: boolean;
}>();

const emit = defineEmits<{ reply: [comment: DisplayComment] }>();

const isAnonymous = computed(() => props.comment.author_name === "Anonymous");

const bubbleClass = computed(() => {
  if (props.comment.pending) return "bubble-pending";
  if (props.comment.is_author) return "bubble-author";
  return "bubble-default";
});
</script>

<template>
  <article class="comment-item flex gap-3 sm:gap-4">
    <div
      class="avatar relative shrink-0"
      :class="compact ? 'w-8 h-8 mt-1' : 'w-10 h-10'"
    >
      <img
        v-if="comment.is_author"
        :src="COMMENT_AUTHOR_AVATAR"
        alt=""
        class="w-full h-full rounded-full object-cover block"
      />
      <div
        v-else
        class="w-full h-full rounded-full grid place-items-center font-bold select-none"
        :class="[
          commentAvatarTint(comment.author_name),
          compact ? 'text-xs' : 'text-sm',
        ]"
        aria-hidden="true"
      >
        <Icon v-if="isAnonymous" name="solar:user-linear" class="w-1/2 h-1/2" />
        <template v-else>{{ commentInitial(comment.author_name) }}</template>
      </div>
      <svg
        class="avatar-sketch pointer-events-none absolute -inset-[3px] w-[calc(100%+6px)] h-[calc(100%+6px)]"
        :class="
          comment.is_author
            ? 'text-blue-500/80 dark:text-sky-400/70'
            : 'text-gray-400/60 dark:text-slate-500/60'
        "
        viewBox="0 0 44 44"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 3 C31 2.5 40 9 41 20 C42 32 33 41.5 21 41 C10 40.5 2.5 32 3 21 C3.5 10 12 3.5 22 3 Z"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>

    <div class="min-w-0 flex-1">
      <div
        class="bubble rounded-2xl rounded-tl-[0.375rem] border px-4 py-3"
        :class="bubbleClass"
      >
        <header
          class="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1 text-sm leading-snug"
        >
          <span class="comment-name font-semibold">
            {{ comment.author_name }}
          </span>
          <span
            v-if="comment.is_author"
            class="author-badge inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide"
          >
            <Icon name="solar:pen-2-linear" class="w-3 h-3" />
            Author
          </span>
          <span
            v-if="comment.pending"
            class="pending-badge inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide"
          >
            <Icon name="solar:clock-circle-linear" class="w-3 h-3" />
            Awaiting moderation
          </span>
          <time
            class="comment-time text-xs"
            :datetime="comment.created_at"
            :title="dateFormat(new Date(comment.created_at))"
          >
            {{ commentTimeAgo(comment.created_at) }}
          </time>
        </header>
        <p class="comment-body m-0 whitespace-pre-line break-words">
          {{ comment.body }}
        </p>
      </div>

      <button
        v-if="canReply"
        type="button"
        class="reply-button hand-drawn-underline-group mt-1.5 ml-3 inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
        :aria-label="`Reply to ${comment.author_name}`"
        @click="emit('reply', comment)"
      >
        <Icon name="solar:reply-linear" class="w-4 h-4" />
        <span class="hand-drawn-underline-hover">Reply</span>
      </button>
    </div>
  </article>
</template>

<style scoped>
.bubble {
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease;
}

.bubble-default {
  background-color: rgb(249 250 251);
  border-color: rgb(229 231 235 / 0.8);
}

.bubble-author {
  background-color: rgb(239 246 255);
  border-color: rgb(191 219 254);
}

.bubble-pending {
  background-color: rgb(255 251 235 / 0.6);
  border-color: rgb(251 191 36 / 0.7);
  border-style: dashed;
}

.comment-name {
  color: #111827;
}

.comment-time {
  color: #6b7280;
}

.comment-body {
  color: #1f2937;
  font-size: 0.975rem;
  line-height: 1.65;
  text-wrap: pretty;
}

.author-badge {
  color: #1d4ed8;
  background-color: rgb(219 234 254);
}

.pending-badge {
  color: #b45309;
  background-color: rgb(254 243 199);
}

.reply-button {
  color: #6b7280;
}

.reply-button:hover,
.reply-button:focus-visible {
  color: #111827;
}

html.dark .bubble-default {
  background-color: rgb(30 41 59 / 0.45);
  border-color: rgb(51 65 85 / 0.6);
}

html.dark .bubble-author {
  background-color: rgb(14 165 233 / 0.08);
  border-color: rgb(56 189 248 / 0.25);
}

html.dark .bubble-pending {
  background-color: rgb(245 158 11 / 0.05);
  border-color: rgb(251 191 36 / 0.4);
}

html.dark .comment-name {
  color: #f1f5f9;
}

html.dark .comment-time,
html.dark .reply-button {
  color: #94a3b8;
}

html.dark .reply-button:hover,
html.dark .reply-button:focus-visible {
  color: #f8fafc;
}

html.dark .comment-body {
  color: #cbd5e1;
}

html.dark .author-badge {
  color: #bae6fd;
  background-color: rgb(14 165 233 / 0.18);
}

html.dark .pending-badge {
  color: #fcd34d;
  background-color: rgb(245 158 11 / 0.15);
}

html.sepia .bubble-default {
  background-color: #ece2cb;
  border-color: rgb(92 73 50 / 0.18);
}

html.sepia .bubble-author {
  background-color: #e6d9bb;
  border-color: rgb(139 69 19 / 0.35);
}

html.sepia .bubble-pending {
  background-color: rgb(236 226 203 / 0.6);
  border-color: rgb(180 120 40 / 0.6);
}

html.sepia .comment-name {
  color: #2c2013;
}

html.sepia .comment-time,
html.sepia .reply-button {
  color: #756045;
}

html.sepia .reply-button:hover {
  color: #2c2013;
}

html.sepia .comment-body {
  color: #433422;
}

html.sepia .author-badge {
  color: #f1e7d0;
  background-color: #8b4513;
}

html.sepia .avatar-sketch {
  color: rgb(92 73 50 / 0.55);
}
</style>
