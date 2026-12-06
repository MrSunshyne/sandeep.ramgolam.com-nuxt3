<template>
  <aside
    class="subscribe-card rounded-2xl border p-5 sm:p-6 mb-10"
    aria-labelledby="subscribe-card-title"
  >
    <div class="flex items-start gap-3 mb-4">
      <Icon
        name="solar:letter-linear"
        class="subscribe-card-icon w-6 h-6 shrink-0 mt-0.5"
      />
      <div>
        <h2 id="subscribe-card-title" class="m-0 text-lg font-bold">
          Get the next post by email
        </h2>
        <p class="subscribe-card-text m-0 mt-1 text-sm">
          An email when I publish a new post or project, nothing else.
          Unsubscribe in one click.
        </p>
      </div>
    </div>
    <SubscribeForm input-id="subscribe-card-email" />
  </aside>
</template>

<style scoped>
.subscribe-card {
  background-color: rgb(249 250 251);
  border-color: rgb(229 231 235);
}

.subscribe-card-icon {
  color: #2563eb;
}

.subscribe-card-text {
  color: #4b5563;
}

html.dark .subscribe-card {
  background-color: rgb(30 41 59 / 0.45);
  border-color: rgb(51 65 85 / 0.6);
}

html.dark .subscribe-card-icon {
  color: #38bdf8;
}

html.dark .subscribe-card-text {
  color: #94a3b8;
}

html.sepia .subscribe-card {
  background-color: #ece2cb;
  border-color: rgb(92 73 50 / 0.25);
}

html.sepia .subscribe-card-icon {
  color: #8b4513;
}

html.sepia .subscribe-card-text {
  color: #756045;
}
</style>
