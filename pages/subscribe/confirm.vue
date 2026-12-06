<template>
  <div class="contain pb-16 sm:pb-20">
    <div class="max-w-2xl mx-auto">
      <template v-if="state === 'loading'">
        <h1 class="font-bold tracking-tight text-3xl sm:text-4xl mb-2">
          Confirming…
        </h1>
        <p class="text-base sm:text-lg text-gray-600 dark:text-gray-400">
          One moment.
        </p>
      </template>

      <template v-else-if="state === 'ok' && prefs">
        <Icon
          name="solar:check-circle-linear"
          class="confirm-icon w-12 h-12 mb-4"
        />
        <h1 class="font-bold tracking-tight text-3xl sm:text-4xl mb-2">
          You're in
        </h1>
        <p class="text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-8">
          {{ summary }}
        </p>
        <div class="flex flex-wrap gap-x-6 gap-y-2">
          <NuxtLink
            :to="`/subscribe/manage/?token=${encodeURIComponent(token)}`"
            class="font-semibold underline underline-offset-4"
          >
            Manage your emails
          </NuxtLink>
          <NuxtLink
            to="/blog"
            class="font-semibold underline underline-offset-4"
          >
            Read the blog
          </NuxtLink>
        </div>
      </template>

      <template v-else>
        <h1 class="font-bold tracking-tight text-3xl sm:text-4xl mb-2">
          This link didn't work
        </h1>
        <p class="text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-8">
          It may be incomplete, or the address was deleted since. You can
          subscribe again in a few seconds.
        </p>
        <NuxtLink
          to="/subscribe/"
          class="font-semibold underline underline-offset-4"
        >
          Subscribe
        </NuxtLink>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SubscriptionPrefs } from "@/types";

// Opened from the confirmation email. Confirms with JavaScript on load, so a
// mail scanner that only fetches the link doesn't confirm anything.
const apiBase = useRuntimeConfig().public.commentsApiUrl;
const route = useRoute();

const state = ref<"loading" | "ok" | "error">("loading");
const prefs = ref<SubscriptionPrefs | null>(null);
const token = ref("");

const summary = computed(() => {
  const p = prefs.value;
  if (p?.wants_posts && p.wants_replies)
    return "You'll get an email when I publish a new post or project, and when someone replies to your comments.";
  if (p?.wants_replies)
    return "You'll get an email when someone replies to your comments.";
  return "You'll get an email when I publish a new post or project.";
});

onMounted(async () => {
  token.value = typeof route.query.token === "string" ? route.query.token : "";
  if (!token.value) {
    state.value = "error";
    return;
  }
  try {
    prefs.value = await $fetch<SubscriptionPrefs>(
      `${apiBase}/api/subscription/confirm`,
      { method: "POST", body: { token: token.value } },
    );
    state.value = "ok";
  } catch {
    state.value = "error";
  }
});

useHead({
  title: "Confirm your email | Sandeep Ramgolam",
  meta: [{ name: "robots", content: "noindex" }],
});
</script>

<style scoped>
.confirm-icon {
  color: #059669;
}

html.dark .confirm-icon {
  color: #34d399;
}

html.sepia .confirm-icon {
  color: #8b4513;
}
</style>
