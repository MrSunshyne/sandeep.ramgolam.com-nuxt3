<template>
  <div class="contain pb-16 sm:pb-20">
    <div class="max-w-2xl mx-auto">
      <h1 class="font-bold tracking-tight text-3xl sm:text-4xl mb-2">
        Your emails
      </h1>

      <p
        v-if="state === 'loading'"
        class="text-base sm:text-lg text-gray-600 dark:text-gray-400"
      >
        Loading…
      </p>

      <template v-else-if="state === 'deleted'">
        <p class="text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-8">
          Your email address has been deleted. You won't hear from this site
          again unless you subscribe anew.
        </p>
        <NuxtLink to="/" class="font-semibold underline underline-offset-4">
          Back to the homepage
        </NuxtLink>
      </template>

      <template v-else-if="state === 'error' || !prefs">
        <p class="text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-8">
          This link didn't work. It may be incomplete, or the address was
          deleted.
        </p>
        <NuxtLink
          to="/subscribe/"
          class="font-semibold underline underline-offset-4"
        >
          Subscribe
        </NuxtLink>
      </template>

      <template v-else>
        <p class="text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-8">
          Settings for <span class="font-semibold">{{ prefs.email }}</span>
        </p>

        <div
          v-if="prefs.status === 'pending'"
          class="notice flex items-start gap-3 rounded-2xl border px-4 py-3 mb-8"
        >
          <Icon name="solar:letter-linear" class="w-5 h-5 shrink-0 mt-0.5" />
          <p class="m-0 text-sm">
            Confirm your email first: click the link in the confirmation email.
            Until then, nothing is sent.
          </p>
        </div>
        <div
          v-else-if="prefs.status === 'unsubscribed'"
          class="notice flex items-start gap-3 rounded-2xl border px-4 py-3 mb-8"
        >
          <Icon
            name="solar:check-circle-linear"
            class="w-5 h-5 shrink-0 mt-0.5"
          />
          <p class="m-0 text-sm">
            You're unsubscribed and won't get any more emails.
            <NuxtLink
              to="/subscribe/"
              class="font-semibold underline underline-offset-4"
              >Subscribe again</NuxtLink
            >
          </p>
        </div>

        <ul
          v-if="prefs.status === 'active'"
          class="list-none m-0 p-0 flex flex-col gap-3 mb-10"
        >
          <li v-for="option in options" :key="option.key">
            <label
              class="option flex items-start gap-3 rounded-2xl border px-4 py-3 cursor-pointer"
            >
              <input
                type="checkbox"
                class="option-box mt-1 shrink-0"
                :checked="prefs[option.key]"
                :disabled="saving !== null"
                @change="toggle(option.key, $event.target as HTMLInputElement)"
              />
              <span class="flex-1">
                <span class="block font-semibold">{{ option.title }}</span>
                <span class="block text-sm text-gray-600 dark:text-gray-400">
                  {{ option.text }}
                </span>
              </span>
              <Icon
                v-if="saving === option.key"
                name="solar:refresh-linear"
                class="w-4 h-4 mt-1 animate-spin"
              />
            </label>
          </li>
        </ul>

        <p
          v-if="error"
          class="error-text m-0 mb-6 flex items-center gap-2 text-sm"
          role="alert"
        >
          <Icon name="solar:danger-circle-linear" class="w-4 h-4 shrink-0" />
          {{ error }}
        </p>

        <div class="flex flex-wrap gap-3">
          <button
            v-if="prefs.status !== 'unsubscribed'"
            type="button"
            class="action-button inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold"
            :disabled="busy"
            @click="unsubscribe"
          >
            <Icon name="solar:close-circle-linear" class="w-4 h-4" />
            Unsubscribe from everything
          </button>
          <button
            type="button"
            class="action-button danger inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold"
            :disabled="busy"
            @click="deleteAddress"
          >
            <Icon name="solar:trash-bin-minimalistic-linear" class="w-4 h-4" />
            Delete my email address
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SubscriptionPrefs } from "@/types";

// Opened from the link in every email. The token in the URL is the only key.
const apiBase = useRuntimeConfig().public.commentsApiUrl;
const route = useRoute();

const state = ref<"loading" | "ready" | "error" | "deleted">("loading");
const prefs = ref<SubscriptionPrefs | null>(null);
const token = ref("");
const saving = ref<"wants_posts" | "wants_replies" | null>(null);
const busy = ref(false);
const error = ref("");

const options = [
  {
    key: "wants_posts",
    title: "New posts and projects",
    text: "An email when Sandeep publishes something new.",
  },
  {
    key: "wants_replies",
    title: "Replies to my comments",
    text: "An email when someone replies in a conversation you joined.",
  },
] as const;

onMounted(async () => {
  token.value = typeof route.query.token === "string" ? route.query.token : "";
  if (!token.value) {
    state.value = "error";
    return;
  }
  try {
    prefs.value = await $fetch<SubscriptionPrefs>(
      `${apiBase}/api/subscription`,
      { query: { token: token.value } },
    );
    state.value = "ready";
  } catch {
    state.value = "error";
  }
});

async function toggle(
  key: "wants_posts" | "wants_replies",
  box: HTMLInputElement,
) {
  saving.value = key;
  error.value = "";
  try {
    prefs.value = await $fetch<SubscriptionPrefs>(
      `${apiBase}/api/subscription`,
      { method: "PATCH", body: { token: token.value, [key]: box.checked } },
    );
  } catch {
    error.value = "Couldn't save that change. Please try again.";
    box.checked = !box.checked;
  } finally {
    saving.value = null;
  }
}

async function unsubscribe() {
  busy.value = true;
  error.value = "";
  try {
    prefs.value = await $fetch<SubscriptionPrefs>(
      `${apiBase}/api/subscription/unsubscribe`,
      { method: "POST", body: { token: token.value } },
    );
  } catch {
    error.value = "Couldn't unsubscribe. Please try again.";
  } finally {
    busy.value = false;
  }
}

async function deleteAddress() {
  if (
    !window.confirm(
      "Delete your email address? You'll stop getting every email from this site.",
    )
  )
    return;
  busy.value = true;
  error.value = "";
  try {
    await $fetch(`${apiBase}/api/subscription`, {
      method: "DELETE",
      body: { token: token.value },
    });
    localStorage.removeItem(COMMENTS_EMAIL_KEY);
    state.value = "deleted";
  } catch {
    error.value = "Couldn't delete your address. Please try again.";
  } finally {
    busy.value = false;
  }
}

useHead({
  title: "Your emails | Sandeep Ramgolam",
  meta: [{ name: "robots", content: "noindex" }],
});
</script>

<style scoped>
.option,
.notice {
  background-color: rgb(249 250 251);
  border-color: rgb(229 231 235);
}

.option-box {
  width: 1.1rem;
  height: 1.1rem;
  accent-color: #2563eb;
}

.action-button {
  border-color: rgb(209 213 219);
  transition:
    border-color 0.2s ease,
    color 0.2s ease;
}

.action-button:not(:disabled):hover {
  border-color: currentColor;
}

.action-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.action-button.danger,
.error-text {
  color: #dc2626;
}

html.dark .option,
html.dark .notice {
  background-color: rgb(30 41 59 / 0.45);
  border-color: rgb(51 65 85 / 0.6);
}

html.dark .option-box {
  accent-color: #38bdf8;
}

html.dark .action-button {
  border-color: rgb(71 85 105);
}

html.dark .action-button.danger,
html.dark .error-text {
  color: #f87171;
}

html.sepia .option,
html.sepia .notice {
  background-color: #ece2cb;
  border-color: rgb(92 73 50 / 0.25);
}

html.sepia .option-box {
  accent-color: #8b4513;
}

html.sepia .action-button {
  border-color: rgb(92 73 50 / 0.35);
}
</style>
