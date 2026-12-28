<script setup lang="ts">
import { profile } from "@/data/experience";

definePageMeta({
  layout: "home",
});

const personJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: profile.name,
      alternateName: profile.handle,
      url: profile.website,
      email: `mailto:${profile.email}`,
      jobTitle: "Software Engineer",
      description: profile.summary,
      address: {
        "@type": "PostalAddress",
        addressCountry: "MU",
      },
      knowsAbout: [
        "Agentic Engineering",
        "WebMCP",
        "Chrome Built-in AI",
        "Web Technologies",
        "Vue.js",
        "Nuxt",
        "TypeScript",
        "Cloudflare Workers",
        "UX Design",
        "LoRA Fine-tuning",
      ],
      sameAs: [
        profile.links.github,
        profile.links.huggingface,
        profile.links.linkedin,
        profile.links.x,
        profile.links.gde,
      ],
    },
    {
      "@type": "WebSite",
      name: profile.name,
      url: profile.website,
      description: profile.summary,
    },
  ],
};

useHead({
  title: "Sandeep Ramgolam | Web, AI & products",
  meta: [
    {
      name: "description",
      content:
        "Engineer based in Mauritius, building for the web since 2009. Shipping products with AI agents, exploring browser-native AI, UX, Linux and nature.",
    },
    {
      property: "og:title",
      content: "Sandeep Ramgolam | Web, AI & products",
    },
    {
      property: "og:description",
      content:
        "Engineer based in Mauritius, building for the web since 2009. Shipping products with AI agents, exploring browser-native AI, UX, Linux and nature.",
    },
  ],
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify(personJsonLd),
    },
  ],
});

defineOgImage("IndexTemplate");
</script>

<template>
  <section class="page-home flex flex-wrap content-center">
    <!-- <OgImageStatic component="OgImageIndex" /> -->
    <div class="w-full flex flex-col">
      <HomeHero />

      <SiteNavBottom />

      <HomeBlogSummary />

      <HomeEventSummary />

      <HomeProjects />

      <HomeWallpaperSection />
    </div>
  </section>
</template>

<style>
.text-gradient {
  background-image: var(--accent-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  background-size: 400%;
  background-position: 0%;
}

.instructions {
  line-height: 1.6;
  margin: 1rem 0;
  border: 1px solid rgba(var(--accent), 25%);
  background-color: white;
  padding: 1rem;
  border-radius: 0.4rem;
}

.instructions code {
  font-size: 0.875em;
  font-weight: bold;
  background: rgba(var(--accent), 12%);
  color: rgb(var(--accent));
  border-radius: 4px;
  padding: 0.3em 0.45em;
}

.instructions strong {
  color: rgb(var(--accent));
}

.link-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(24ch, 1fr));
  gap: 1rem;
  padding: 0;
}
</style>
