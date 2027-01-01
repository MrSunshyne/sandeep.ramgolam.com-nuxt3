<script setup lang="ts">
const year = new Date().getFullYear();
</script>

<template>
  <!-- extra bottom padding on mobile clears the fixed bottom dock -->
  <div
    class="contain text-sm uppercase tracking-wide pt-10 pb-28 sm:py-10 flex items-center justify-center md:justify-between"
  >
    <ul class="hidden md:block">
      <li>&copy; {{ year }} | Sandeep Ramgolam</li>
    </ul>
    <div class="flex items-center">
      <ul class="menu">
        <li>
          <NuxtLink to="/about">About</NuxtLink>
        </li>
        <li>
          <NuxtLink to="/timeline/?type=project">Projects</NuxtLink>
        </li>
        <li>
          <NuxtLink to="/timeline">Timeline</NuxtLink>
        </li>
        <li>
          <NuxtLink to="/subscribe/">Subscribe</NuxtLink>
        </li>
        <li>
          <a href="/llms.txt">llms.txt</a>
        </li>
      </ul>
      <div class="ml-4 pl-4 border-l border-gray-300 dark:border-slate-600">
        <ClientOnly>
          <site-color-picker />
          <template #fallback>
            <SiteColorPickerPlaceholder />
          </template>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.menu {
  display: flex;

  a {
    @apply pl-2;

    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
