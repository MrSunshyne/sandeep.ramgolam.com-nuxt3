<script setup lang="ts">
import type { BlogPost } from "@/types";

const route = useRoute();
const slug = route.params.slug[0];

const { data: post } = await useAsyncData("blogpost" + slug, () =>
  queryCollection<BlogPost>("blog").where("slug", "=", slug).first(),
);

const customOgImageUrl = post.value?.og_image
  ? post.value.og_image.startsWith("http")
    ? post.value.og_image
    : `https://sandeep.ramgolam.com${post.value.og_image}`
  : undefined;

if (post.value) {
  useHead({
    title: post.value?.title ?? "",
    meta: [
      {
        name: "description",
        content: post.value?.custom_excerpt,
      },
      { property: "og:type", content: "article" },
      {
        property: "og:title",
        content: post.value?.title,
      },
      {
        property: "og:description",
        content: post.value?.custom_excerpt,
      },
      ...(customOgImageUrl
        ? [
            { property: "og:image", content: customOgImageUrl },
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
            { property: "og:image:alt", content: post.value?.title ?? "" },
            { name: "twitter:card", content: "summary_large_image" },
            { name: "twitter:image", content: customOgImageUrl },
            { name: "twitter:image:alt", content: post.value?.title ?? "" },
          ]
        : [{ property: "og:image" }, { name: "twitter:image" }]),
      {
        property: "og:url",
      },
      {
        name: "twitter:title",
        content: post.value?.title,
      },
      {
        name: "twitter:description",
        content: post.value?.custom_excerpt,
      },
      {
        name: "twitter:url",
      },
      {
        name: "twitter:label1",
        content: "Written by",
      },
    ],
  });
}

// OG Images
if (!customOgImageUrl) {
  defineOgImage("BlogTemplate", {
    title: post.value?.title,
    description: dateFormat(new Date(post.value?.date || "")),
    customImage: post.value?.feature_image,
  });
}

// Cover Image
const coverImage = computed(() => {
  if (post.value?.feature_image) {
    return post.value?.feature_image;
  }

  return `/_og/d/image?path=/blog/${slug}&title=${encodeURIComponent(post.value?.title || "")}`;
});
</script>

<template>
  <article v-if="post" class="">
    <BlogHead :post="post" />

    <div
      v-if="post.feature_image"
      class="mx-auto w-full aspect-[2/1] max-w-4xl px-4 sm:px-6 lg:px-0"
    >
      <img
        :src="coverImage"
        class="w-full h-full object-cover shadow-xl rounded-xl"
        :alt="post.title"
        :style="transitionName(post.slug, 'blog-cover')"
        sizes="100vw sm:100vw md:100vw lg:1024px xl:1024px"
      />
    </div>

    <div class="mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl flex flex-col lg:gap-8">
      <article class="w-full min-w-0">
        <div
          class="mt-8 pb-24 dark:text-gray-300 dark:prose-pre:!bg-gray-800/60 prose prose-primary dark:prose-invert max-w-none mx-auto"
        >
          <ContentRenderer :value="post" />
        </div>
      </article>

      <BlogComments :slug="slug" />
    </div>
  </article>
</template>
