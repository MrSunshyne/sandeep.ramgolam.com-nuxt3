<script setup lang="ts">
// Email signup for new posts and projects. Same bot defences as the comment
// form (honeypot, fill time, Turnstile); the worker sends a confirmation link
// and always answers the same way, so this can't reveal who is subscribed.
const props = withDefaults(defineProps<{ inputId?: string }>(), {
  inputId: "subscribe-email",
});

const apiBase = useRuntimeConfig().public.commentsApiUrl;

const email = ref("");
const website = ref(""); // honeypot — humans never see the field
const startedAt = ref(0);
const sending = ref(false);
const done = ref(false);
const error = ref("");

const turnstileEl = ref<HTMLElement | null>(null);
const { preload, getToken, reset } = useTurnstile(turnstileEl);

onMounted(() => {
  email.value = localStorage.getItem(COMMENTS_EMAIL_KEY) ?? "";
});

function onInteraction() {
  if (!startedAt.value) startedAt.value = Date.now();
  preload();
}

function friendlyError(err: unknown): string {
  const data = (err as { data?: { error?: string; message?: string } })?.data;
  switch (data?.error) {
    case "too_fast":
      return "That was quick! Give it a second and try again.";
    case "rate_limited":
      return "Too many attempts. Try again in a minute.";
    case "turnstile_failed":
      return "We couldn't verify you're human. Please try again.";
    case "validation_failed":
      return data.message ?? "Check your email address and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

async function submit() {
  if (sending.value) return;
  sending.value = true;
  error.value = "";
  try {
    const token = await getToken();
    await $fetch(`${apiBase}/api/subscribe`, {
      method: "POST",
      body: {
        email: email.value.trim(),
        turnstile_token: token,
        website: website.value,
        form_started_at: startedAt.value,
      },
    });
    localStorage.setItem(COMMENTS_EMAIL_KEY, email.value.trim());
    done.value = true;
  } catch (err) {
    reset();
    error.value = friendlyError(err);
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <div
    v-if="done"
    class="subscribe-done flex items-start gap-3 rounded-2xl border px-4 py-3"
    role="status"
  >
    <Icon name="solar:letter-opened-linear" class="w-6 h-6 shrink-0 mt-0.5" />
    <div>
      <p class="m-0 font-semibold">Check your inbox</p>
      <p class="m-0 mt-0.5 text-sm opacity-85">
        If {{ email.trim() }} isn't subscribed yet, a confirmation link is on
        its way. Nothing else is sent until you click it.
      </p>
    </div>
  </div>

  <form
    v-else
    class="flex flex-col gap-2"
    @focusin="onInteraction"
    @submit.prevent="submit"
  >
    <div class="flex flex-col sm:flex-row gap-2">
      <label :for="props.inputId" class="sr-only">Email address</label>
      <input
        :id="props.inputId"
        v-model="email"
        type="email"
        required
        maxlength="254"
        autocomplete="email"
        placeholder="you@example.com"
        class="subscribe-field flex-1 min-w-0 rounded-full border px-4 py-2.5"
      />
      <button
        type="submit"
        :disabled="sending"
        class="subscribe-button inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-bold transition-all disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <Icon
          :name="sending ? 'solar:refresh-linear' : 'solar:letter-linear'"
          class="w-4 h-4"
          :class="{ 'animate-spin': sending }"
        />
        {{ sending ? "Subscribing…" : "Subscribe" }}
      </button>
    </div>
    <input
      v-model="website"
      class="subscribe-hp"
      type="text"
      name="website"
      tabindex="-1"
      autocomplete="off"
      aria-hidden="true"
    />
    <div ref="turnstileEl" />
    <p
      v-if="error"
      class="subscribe-error m-0 flex items-center gap-2 text-sm"
      role="alert"
    >
      <Icon name="solar:danger-circle-linear" class="w-4 h-4 shrink-0" />
      {{ error }}
    </p>
  </form>
</template>

<style scoped>
.subscribe-field {
  color: #111827;
  background-color: #ffffff;
  border-color: rgb(209 213 219);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.subscribe-field::placeholder {
  color: #9ca3af;
}

.subscribe-field:focus {
  outline: none;
  border-color: rgb(59 130 246 / 0.6);
  box-shadow: 0 0 0 3px rgb(59 130 246 / 0.15);
}

.subscribe-button {
  color: #ffffff;
  background-color: #111827;
}

.subscribe-button:not(:disabled):hover {
  background-color: #1d4ed8;
  transform: translateY(-1px);
}

.subscribe-button:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

.subscribe-done {
  color: #065f46;
  background-color: rgb(236 253 245);
  border-color: rgb(167 243 208);
}

.subscribe-error {
  color: #dc2626;
}

html.dark .subscribe-field {
  color: #e2e8f0;
  background-color: rgb(2 6 23 / 0.45);
  border-color: rgb(51 65 85 / 0.8);
}

html.dark .subscribe-field::placeholder {
  color: #64748b;
}

html.dark .subscribe-field:focus {
  border-color: rgb(56 189 248 / 0.55);
  box-shadow: 0 0 0 3px rgb(56 189 248 / 0.15);
}

html.dark .subscribe-button {
  color: #0f172a;
  background-color: #f1f5f9;
}

html.dark .subscribe-button:not(:disabled):hover {
  background-color: #7dd3fc;
}

html.dark .subscribe-done {
  color: #a7f3d0;
  background-color: rgb(16 185 129 / 0.1);
  border-color: rgb(52 211 153 / 0.25);
}

html.dark .subscribe-error {
  color: #f87171;
}

html.sepia .subscribe-field {
  color: #2c2013;
  background-color: #f6efdd;
  border-color: rgb(92 73 50 / 0.25);
}

html.sepia .subscribe-field::placeholder {
  color: #9a8466;
}

html.sepia .subscribe-field:focus {
  border-color: rgb(139 69 19 / 0.55);
  box-shadow: 0 0 0 3px rgb(139 69 19 / 0.15);
}

html.sepia .subscribe-button {
  color: #f1e7d0;
  background-color: #2c2013;
}

html.sepia .subscribe-button:not(:disabled):hover {
  background-color: #8b4513;
}

@media (prefers-reduced-motion: reduce) {
  .subscribe-button:not(:disabled):hover {
    transform: none;
  }
}

/* Honeypot: off-screen but not display:none, which naive bots skip */
.subscribe-hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  opacity: 0;
}
</style>
