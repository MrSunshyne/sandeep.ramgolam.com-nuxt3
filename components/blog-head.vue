<script setup lang="ts">
import type { BlogPost } from "~/types";
import { dateFormat } from "~/utils/date-utils";
import { estimateReadingTime } from "~/utils/reading-time";

const props = defineProps<{
  post: BlogPost;
}>();

const formattedDate = computed(() =>
  props.post?.date ? dateFormat(new Date(props.post.date)) : "",
);

const readingMinutes = computed(() => estimateReadingTime(props.post?.body));
</script>

<template>
  <header class="blog-header pt-2 sm:pt-4">
    <div class="mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
      <NuxtLink
        to="/blog/"
        class="blog-back-link inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors group mb-5"
      >
        <svg
          class="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10.5 3.5L5.5 8L10.5 12.5"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="hand-drawn-underline-hover">All posts</span>
      </NuxtLink>

      <h1
        class="blog-title text-3xl sm:text-4xl lg:text-[2.625rem] font-black tracking-tight leading-[1.14] text-gray-900 dark:text-white text-balance"
        :style="transitionName(post.slug, 'blog-title')"
      >
        {{ post.title }}
      </h1>

      <p
        v-if="post.custom_excerpt"
        class="blog-excerpt mt-4 text-lg sm:text-xl leading-relaxed text-gray-600 dark:text-slate-300 text-pretty"
      >
        {{ post.custom_excerpt }}
      </p>

      <div
        class="blog-meta mt-6 flex items-center gap-3 text-sm text-gray-500 dark:text-slate-400"
      >
        <NuxtLink
          to="/about"
          class="avatar-link relative w-9 h-9 shrink-0 block group"
          aria-label="About Sandeep Ramgolam"
        >
          <img
            class="w-full h-full rounded-full object-cover block"
            src="https://github.com/MrSunshyne.png"
            alt="Sandeep Ramgolam"
            width="36"
            height="36"
          />
          <svg
            class="avatar-sketch pointer-events-none absolute -inset-[3px] w-[calc(100%+6px)] h-[calc(100%+6px)] text-gray-400/75 dark:text-slate-400/55 group-hover:text-blue-500 dark:group-hover:text-blue-400"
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
        </NuxtLink>

        <div
          class="flex flex-col sm:flex-row sm:items-center sm:flex-wrap gap-y-0.5 sm:gap-x-2.5 leading-snug"
        >
          <NuxtLink
            to="/about"
            class="blog-author-name font-semibold text-gray-800 dark:text-slate-200 hand-drawn-underline-hover w-fit"
          >
            Sandeep Ramgolam
          </NuxtLink>

          <span
            class="meta-dot hidden sm:inline select-none text-gray-300 dark:text-slate-600"
            aria-hidden="true"
          >
            &middot;
          </span>

          <div class="flex items-center gap-2 text-xs sm:text-sm">
            <time
              v-if="formattedDate"
              class="byline-meta-date whitespace-nowrap"
              :datetime="String(post.date)"
            >
              {{ formattedDate }}
            </time>

            <span
              v-if="formattedDate"
              class="meta-dot select-none text-gray-300 dark:text-slate-600"
              aria-hidden="true"
            >
              &middot;
            </span>

            <span class="byline-reading-time whitespace-nowrap">
              {{ readingMinutes }} min read
            </span>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="post.feature_image"
      class="mx-auto mt-8 px-4 sm:px-6 max-w-[52rem]"
    >
      <figure
        class="blog-cover-frame relative p-1.5 sm:p-2 rounded-xl bg-gray-50/85 dark:bg-slate-900/45"
      >
        <svg
          class="cover-sketch pointer-events-none absolute -inset-[2px] w-[calc(100%+4px)] h-[calc(100%+4px)] text-gray-400/65 dark:text-slate-400/45"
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

        <div
          class="relative w-full aspect-[2/1] overflow-hidden rounded-lg bg-gray-100 dark:bg-slate-900/60"
        >
          <img
            :src="post.feature_image"
            class="w-full h-full object-cover block"
            :alt="post.title"
            :style="transitionName(post.slug, 'blog-cover')"
            sizes="100vw sm:100vw md:832px lg:832px"
          />
        </div>
      </figure>
    </div>

    <div v-else class="mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
      <div
        class="blog-divider mt-8 text-gray-400/55 dark:text-slate-400/35"
        aria-hidden="true"
      >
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
    </div>
  </header>
</template>

<style scoped>
.avatar-sketch {
  transition:
    color 0.25s ease,
    transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.avatar-link:hover .avatar-sketch {
  transform: rotate(-8deg) scale(1.04);
}

html.sepia .blog-title {
  color: #332618;
}

html.sepia .blog-excerpt {
  color: #5c4932;
}

html.sepia .blog-back-link,
html.sepia .blog-meta {
  color: #756045;
}

html.sepia .blog-back-link:hover,
html.sepia .blog-author-name {
  color: #332618;
}

html.sepia .meta-dot {
  color: rgb(143 121 88 / 0.7);
}

html.sepia .avatar-sketch,
html.sepia .cover-sketch,
html.sepia .blog-divider {
  color: rgb(92 73 50 / 0.55);
}

html.sepia .blog-cover-frame {
  background-color: rgb(232 222 198 / 0.75);
}

@media (prefers-reduced-motion: reduce) {
  .avatar-sketch {
    transition: color 0.25s ease;
  }

  .avatar-link:hover .avatar-sketch {
    transform: none;
  }
}
</style>
