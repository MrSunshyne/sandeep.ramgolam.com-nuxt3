<template>
  <div class="contain pb-16 sm:pb-20">
    <div class="max-w-2xl mx-auto">
      <h1 class="font-bold tracking-tight text-3xl sm:text-4xl mb-2">
        Subscribe
      </h1>
      <p
        class="text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-8 sm:mb-10"
      >
        Get an email when I publish a new post or ship a new project.
      </p>

      <SubscribeForm />

      <ul class="list-none m-0 mt-12 p-0 flex flex-col gap-6">
        <li v-for="point in points" :key="point.title" class="flex gap-3">
          <Icon :name="point.icon" class="point-icon w-6 h-6 shrink-0 mt-0.5" />
          <div>
            <p class="m-0 font-semibold">{{ point.title }}</p>
            <p class="m-0 mt-0.5 text-gray-600 dark:text-gray-400">
              {{ point.text }}
            </p>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
const points = [
  {
    icon: "solar:document-text-linear",
    title: "Only new posts and projects",
    text: "One email when something new is out, with a link to read it on the site.",
  },
  {
    icon: "solar:shield-check-linear",
    title: "Confirm once",
    text: "You'll get one email with a confirmation link. Nothing else is sent until you click it.",
  },
  {
    icon: "solar:close-circle-linear",
    title: "Leave anytime",
    text: "Every email has a one-click unsubscribe, and you can delete your address completely.",
  },
  {
    icon: "solar:chat-round-dots-linear",
    title: "Following a conversation?",
    text: "When you comment on a post, tick “Email me when someone replies” to hear back.",
  },
];

const description =
  "Get an email when Sandeep Ramgolam publishes a new post or ships a new project.";

useHead({
  title: "Subscribe | Sandeep Ramgolam",
  meta: [
    { name: "description", content: description },
    { property: "og:type", content: "page" },
    { property: "og:title", content: "Subscribe | Sandeep Ramgolam" },
    { property: "og:description", content: description },
  ],
});

defineOgImage("GenericTemplate");
</script>

<style scoped>
.point-icon {
  color: #2563eb;
}

html.dark .point-icon {
  color: #38bdf8;
}

html.sepia .point-icon {
  color: #8b4513;
}
</style>
