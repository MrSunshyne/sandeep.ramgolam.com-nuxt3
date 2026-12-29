<template>
  <div class="container work-page pb-16 sm:pb-20">
    <div class="flex items-center gap-3 print:hidden mb-6 sm:mb-8">
      <button
        type="button"
        class="border-2 border-green-600 px-4 py-2 bg-green-600 text-white uppercase text-xs sm:text-sm font-bold rounded hover:bg-green-700 hover:border-green-700 transition-colors cursor-pointer"
        @click="print"
      >
        Print
      </button>
      <p class="uppercase text-xs text-gray-600 dark:text-gray-300">
        This page is also my printable CV
      </p>
    </div>
    <div class="print:block">
      <h1
        class="font-bold tracking-tight text-3xl sm:text-4xl lg:text-5xl mb-3 sm:mb-4"
      >
        Sandeep Ramgolam
      </h1>
      <p
        class="text-base sm:text-lg text-gray-700 dark:text-gray-300 mb-8 sm:mb-12"
      >
        {{ profile.headline }}
      </p>
      <div
        class="grid lg:grid-cols-[2fr_1fr] gap-8 sm:gap-12 lg:gap-16 mb-12 sm:mb-16"
      >
        <div
          class="space-y-4 sm:space-y-5 text-base sm:text-lg leading-relaxed"
        >
          <p class="font-bold text-lg sm:text-xl">
            Software engineer building web products and agentic workflows.
          </p>
          <p>
            <a
              class="underline print:no-underline hover:opacity-80 font-bold"
              target="_blank"
              rel="noopener"
              :href="profile.links.gde"
              >Google Developer Expert in Web Technologies.</a
            >{{ " "
            }}<a
              class="underline print:no-underline hover:opacity-80 print:hidden"
              href="https://developers.google.com/community/experts"
              target="_blank"
              rel="noopener"
              ><span>What is a GDE?</span></a
            >
          </p>
          <p>
            Over the past year my day-to-day shifted from writing code by hand
            to working with AI agents to build and ship products. That includes
            Cloudflare Workers, 3D maps, browser-native AI tools, and fine-tuned
            models. Seventeen years of frontend, UX and architecture work helps
            me review what they produce and keep things maintainable.
          </p>
          <p>
            Through
            <a
              class="underline print:no-underline hover:opacity-80"
              :href="profile.links.upcode"
              target="_blank"
              rel="noopener"
              >Upcode</a
            >, I help engineering leaders and teams transition to practical AI
            workflows. Outside work, I co-organize
            <a
              class="underline print:no-underline hover:opacity-80"
              :href="profile.links.codersmu"
              target="_blank"
              rel="noopener"
              >Coders.mu</a
            >, maintain open-source packages like
            <a
              class="underline print:no-underline hover:opacity-80"
              href="https://github.com/MrSunshyne/vue-webmcp"
              target="_blank"
              rel="noopener"
              >vue-webmcp</a
            >, and write about what holds up in practice.
          </p>
          <p
            class="print:hidden text-sm sm:text-base text-gray-600 dark:text-gray-400"
          >
            Read more on how this shift happened:
            <NuxtLink
              to="/blog/a-year-without-writing-code"
              class="underline hover:opacity-80 font-medium text-gray-900 dark:text-white"
              >A year without writing code</NuxtLink
            >.
          </p>
        </div>

        <div class="text-sm sm:text-base space-y-2 sm:space-y-3 pt-2">
          <div>
            <span class="uppercase text-xs text-gray-600 dark:text-gray-300"
              >email: </span
            ><a
              :href="`mailto:${profile.email}`"
              class="break-all hover:underline"
              >{{ profile.email }}</a
            >
          </div>
          <div>
            <span class="uppercase text-xs text-gray-600 dark:text-gray-300"
              >website: </span
            ><a :href="profile.website" class="break-all hover:underline">{{
              profile.website
            }}</a>
          </div>
          <div>
            <span class="uppercase text-xs text-gray-600 dark:text-gray-300"
              >github: </span
            ><a
              :href="profile.links.github"
              target="_blank"
              rel="noopener"
              class="break-all hover:underline"
              >{{ profile.links.github }}</a
            >
          </div>
          <div>
            <span class="uppercase text-xs text-gray-600 dark:text-gray-300"
              >huggingface: </span
            ><a
              :href="profile.links.huggingface"
              target="_blank"
              rel="noopener"
              class="break-all hover:underline"
              >{{ profile.links.huggingface }}</a
            >
          </div>
          <div>
            <span class="uppercase text-xs text-gray-600 dark:text-gray-300"
              >mob: </span
            >57083334
          </div>
          <div class="pt-2 text-gray-600 dark:text-gray-300">
            Linux, UX &amp; Nature
          </div>
        </div>
      </div>
    </div>

    <section class="mb-12 sm:mb-16">
      <h2 class="page-title">How I work</h2>
      <p class="page-subtitle">What actually changed in how I build products</p>

      <div class="mt-6 sm:mt-8 grid sm:grid-cols-2 gap-6 sm:gap-8">
        <div v-for="item in howIWork" :key="item.title" class="space-y-1.5">
          <h3 class="text-base sm:text-lg font-bold dark:text-white text-black">
            {{ item.title }}
          </h3>
          <p
            class="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed"
          >
            {{ item.text }}
          </p>
        </div>
      </div>
    </section>

    <section class="mb-12 sm:mb-16">
      <h2 class="page-title">My tech stack</h2>
      <p class="page-subtitle">What I reach for daily</p>

      <div class="mt-6 sm:mt-8">
        <div class="space-y-5 sm:space-y-6">
          <div
            v-for="item in stack"
            :key="item.title"
            class="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-0"
          >
            <div
              class="font-bold tracking-wide text-sm sm:text-base text-gray-600 dark:text-gray-400 sm:pr-6 sm:w-44 flex-shrink-0"
            >
              {{ item.title }}
            </div>
            <div
              class="text-lg sm:text-xl lg:text-2xl font-bold dark:text-white text-black"
            >
              {{ item.tech }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="mb-12 sm:mb-16">
      <h2 class="page-title">Career</h2>
      <p class="page-subtitle">
        The places I had the opportunity to contribute
      </p>

      <div class="mt-6 sm:mt-8">
        <div class="space-y-6 sm:space-y-7">
          <div
            v-for="(job, index) in employment"
            :key="job.job_title + index"
            class="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-0"
          >
            <div
              class="font-bold tracking-wide text-sm sm:text-base text-gray-600 dark:text-gray-400 sm:pr-6 sm:w-64 flex-shrink-0"
            >
              {{ job.date_start }} - {{ job.date_end }}
            </div>
            <div class="min-w-0 flex-1">
              <div
                class="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3"
              >
                <component
                  :is="job.company_website ? 'a' : 'div'"
                  :href="job.company_website || undefined"
                  :target="job.company_website ? '_blank' : undefined"
                  :rel="job.company_website ? 'noopener' : undefined"
                  class="text-lg sm:text-xl lg:text-2xl font-bold dark:text-white text-black"
                  :class="job.company_website ? 'hover:underline' : ''"
                >
                  {{ job.company }}
                  <Icon
                    v-if="job.company_website"
                    name="solar:link-bold"
                    class="ml-1 text-base sm:text-lg print:hidden"
                  />
                </component>
                <div
                  class="text-base sm:text-lg lg:text-xl text-gray-600 dark:text-gray-400"
                >
                  // {{ job.job_title }}
                </div>
              </div>
              <p
                v-if="job.text"
                class="mt-1 text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed"
              >
                {{ job.text }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="mb-12 sm:mb-16">
      <h2 class="page-title">Education</h2>

      <div class="mt-6 sm:mt-8">
        <div class="space-y-6 sm:space-y-7">
          <div
            v-for="item in education"
            :key="item.title + item.institution + item.year"
            class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0"
          >
            <div
              class="font-bold tracking-wide text-sm sm:text-base text-gray-600 dark:text-gray-400 sm:pr-6 sm:w-36 whitespace-nowrap flex-shrink-0"
            >
              {{ item.year }}
            </div>
            <div
              class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3"
            >
              <div
                class="text-lg sm:text-xl lg:text-2xl font-bold dark:text-white text-black"
              >
                {{ item.title }}
              </div>
              <div
                class="text-base sm:text-lg lg:text-xl text-gray-600 dark:text-gray-400"
              >
                // {{ item.institution }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="mb-12 sm:mb-16">
      <h2 class="page-title page-break-before">Projects</h2>
      <p class="page-subtitle">Some projects I helped build</p>

      <div class="mt-6 sm:mt-8 space-y-8 sm:space-y-10">
        <div v-for="group in projectGroups" :key="group.label">
          <h3
            class="uppercase text-xs font-bold tracking-wider text-gray-500 dark:text-gray-400 mb-3 sm:mb-4"
          >
            {{ group.label }}
          </h3>
          <div class="space-y-3 sm:space-y-4">
            <div
              v-for="project in group.projects"
              :key="project.name"
              class="sm:flex items-baseline gap-3 min-w-0"
            >
              <h4 class="shrink-0 text-base sm:text-lg font-bold">
                <span
                  class="inline-block w-2 h-2 rounded-full mr-1.5 align-middle"
                  :class="
                    project.status === 'active'
                      ? 'bg-green-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  "
                  :title="
                    project.status === 'active'
                      ? 'Actively maintained'
                      : 'Archived'
                  "
                ></span>
                <a
                  :href="project.url"
                  target="_blank"
                  rel="noopener"
                  class="hover:underline print:no-underline"
                >
                  {{ project.name }}
                  <Icon
                    name="solar:link-bold"
                    class="text-sm text-gray-400 print:hidden"
                  />
                </a>
              </h4>
              <p
                class="sm:truncate text-sm sm:text-base text-gray-600 dark:text-gray-400"
              >
                {{ project.text }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="flex items-center gap-3 print:hidden mt-8 sm:mt-12">
      <button
        type="button"
        class="border-2 border-green-600 px-4 py-2 bg-green-600 text-white uppercase text-xs sm:text-sm font-bold rounded hover:bg-green-700 hover:border-green-700 transition-colors cursor-pointer"
        @click="print"
      >
        Print
      </button>
      <p class="uppercase text-xs text-gray-600 dark:text-gray-300">
        This page is also my printable CV
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  profile,
  howIWork,
  employment,
  education,
  stack,
} from "@/data/experience";
import { projects } from "@/data/projects/";

const projectGroups = [
  {
    label: "Actively maintained",
    projects: projects.filter((p) => p.status === "active"),
  },
  {
    label: "Archived",
    projects: projects.filter((p) => p.status !== "active"),
  },
].filter((group) => group.projects.length > 0);

function print() {
  window.print();
}

const description =
  "Background, workflow, stack, career and projects of Sandeep Ramgolam, a software engineer in Mauritius building web products with AI agents.";

useHead({
  title: "About | Sandeep Ramgolam",
  meta: [
    {
      name: "description",
      content: description,
    },
    { property: "og:type", content: "profile" },
    {
      property: "og:title",
      content: "About | Sandeep Ramgolam",
    },
    {
      property: "og:description",
      content: description,
    },
  ],
});

defineOgImage("GenericTemplate");
</script>

<style>
.page-break-before {
  page-break-before: left;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-bottom: 0.375rem;
  line-height: 1.2;
}

@media (min-width: 640px) {
  .page-title {
    font-size: 1.875rem;
    margin-bottom: 0.5rem;
  }
}

@media (min-width: 1024px) {
  .page-title {
    font-size: 2.25rem;
  }
}

.page-subtitle {
  font-size: 1rem;
  font-weight: 400;
  color: #6b7280;
  margin-bottom: 0;
}

@media (min-width: 640px) {
  .page-subtitle {
    font-size: 1.125rem;
  }
}

html.dark .page-subtitle {
  color: #9ca3af;
}
</style>
