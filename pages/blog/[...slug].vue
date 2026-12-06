<script setup lang="ts">
import type { BlogPost } from "@/types";
import { extractNodeText } from "~/utils/reading-time";

const route = useRoute();
const slug = route.params.slug[0];

const { data: post } = await useAsyncData("blogpost" + slug, () =>
  queryCollection<BlogPost>("blog").where("slug", "=", slug).first(),
);

const normalizeHeading = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Some posts repeat `# <Title>` as the first line of the markdown body; strip
// it when it duplicates the header h1 so the page keeps a single h1.
const renderedPost = computed(() => {
  const value = post.value;
  if (!value?.body || !Array.isArray(value.body.value)) return value;
  const [first, ...rest] = value.body.value;
  if (
    Array.isArray(first) &&
    first[0] === "h1" &&
    normalizeHeading(extractNodeText(first)) === normalizeHeading(value.title)
  ) {
    return {
      ...value,
      body: {
        ...value.body,
        value: rest,
      },
    };
  }
  return value;
});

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
</script>

<template>
  <article v-if="post" class="">
    <BlogHead :post="post" />

    <div class="mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl flex flex-col lg:gap-8">
      <div class="w-full min-w-0">
        <div class="blog-prose mt-8 sm:mt-10 pb-20 max-w-none mx-auto">
          <ContentRenderer v-if="renderedPost" :value="renderedPost" />
        </div>
      </div>

      <SubscribeCard />
      <BlogComments :slug="slug" />
    </div>
  </article>
</template>
