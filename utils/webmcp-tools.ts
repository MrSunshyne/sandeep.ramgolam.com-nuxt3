import { defineWebMCPTool } from "vue-webmcp";
import type { SiteIndex } from "~/server/utils/site-index";

let cachedIndex: SiteIndex | null = null;

async function loadSiteIndex(signal?: AbortSignal): Promise<SiteIndex> {
  if (cachedIndex) return cachedIndex;
  const response = await fetch("/site-index.json", { signal });
  if (!response.ok) {
    throw new Error(`Failed to load site index (${response.status})`);
  }
  cachedIndex = (await response.json()) as SiteIndex;
  return cachedIndex;
}

function clampLimit(value: unknown, fallback: number, max = 10): number {
  const parsed = typeof value === "number" ? Math.floor(value) : fallback;
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

export const getProfileTool = defineWebMCPTool({
  name: "get_profile",
  title: "Get Sandeep's profile",
  description:
    "Return Sandeep Ramgolam's bio, current roles, daily AI and web stack, and profile links.",
  inputSchema: {
    type: "object",
    properties: {},
  },
  async execute(_args, { signal }) {
    const { profile, employment, stack } = await loadSiteIndex(signal);
    const currentRoles = employment
      .filter((job) => job.date_end === "Present")
      .map((job) => `${job.job_title} @ ${job.company}`);

    return {
      name: profile.name,
      location: profile.location,
      since: profile.since,
      summary: profile.summary,
      roles: currentRoles,
      stack: Object.fromEntries(stack.map((item) => [item.title, item.tech])),
      links: {
        website: profile.website,
        github: profile.links.github,
        huggingface: profile.links.huggingface,
        gde: profile.links.gde,
        linkedin: profile.links.linkedin,
      },
    };
  },
});

export const searchPostsTool = defineWebMCPTool<{
  query?: string;
  limit?: number;
}>({
  name: "search_posts",
  title: "Search blog posts",
  description:
    "Search Sandeep's published blog posts by keyword, or return the most recent posts when query is omitted.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Optional keyword matching post title, slug, or excerpt.",
      },
      limit: {
        type: "number",
        description: "Max posts to return (1-10, default 5).",
      },
    },
  },
  async execute(args, { signal }) {
    const { posts } = await loadSiteIndex(signal);
    const q = args?.query?.trim().toLowerCase() ?? "";
    const limit = clampLimit(args?.limit, 5, 10);

    const matched = q
      ? posts.filter(
          (post) =>
            post.title.toLowerCase().includes(q) ||
            post.slug.toLowerCase().includes(q) ||
            post.excerpt.toLowerCase().includes(q),
        )
      : posts;

    return {
      total: matched.length,
      posts: matched.slice(0, limit).map((post) => ({
        title: post.title,
        date: post.date,
        url: post.url,
        excerpt: truncate(post.excerpt, 110),
      })),
    };
  },
});

export const listProjectsTool = defineWebMCPTool<{
  query?: string;
  status?: "active" | "archived" | "all";
  limit?: number;
}>({
  name: "list_projects",
  title: "List projects",
  description:
    "List Sandeep's shipped web, AI, and open-source projects, optionally filtered by keyword or maintenance status.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description:
          "Optional keyword matching project name, tech, or summary.",
      },
      status: {
        type: "string",
        enum: ["active", "archived", "all"],
        description: "Filter by status (default active).",
      },
      limit: {
        type: "number",
        description: "Max projects to return (1-10, default 5).",
      },
    },
  },
  async execute(args, { signal }) {
    const { projects } = await loadSiteIndex(signal);
    const q = args?.query?.trim().toLowerCase() ?? "";
    const status = args?.status ?? "active";
    const limit = clampLimit(args?.limit, 5, 10);

    const matched = projects.filter((project) => {
      if (status !== "all" && project.status !== status) return false;
      if (!q) return true;
      return (
        project.name.toLowerCase().includes(q) ||
        project.text.toLowerCase().includes(q) ||
        project.tech.some((item) => item.toLowerCase().includes(q))
      );
    });

    return {
      total: matched.length,
      projects: matched.slice(0, limit).map((project) => ({
        name: project.name,
        url: project.url,
        started: project.started,
        tech: project.tech.slice(0, 4),
        summary: truncate(project.text, 95),
      })),
    };
  },
});

export const listTalksTool = defineWebMCPTool<{
  query?: string;
  year?: number;
  limit?: number;
}>({
  name: "list_talks",
  title: "List talks",
  description:
    "List Sandeep's conference and meetup talks, optionally filtered by keyword or year.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description:
          "Optional keyword matching talk title, event, or description.",
      },
      year: {
        type: "number",
        description: "Optional four-digit year filter, e.g. 2026.",
      },
      limit: {
        type: "number",
        description: "Max talks to return (1-10, default 6).",
      },
    },
  },
  async execute(args, { signal }) {
    const { talks } = await loadSiteIndex(signal);
    const q = args?.query?.trim().toLowerCase() ?? "";
    const year = typeof args?.year === "number" ? String(args.year) : "";
    const limit = clampLimit(args?.limit, 5, 10);

    const matched = talks.filter((talk) => {
      if (year && !talk.date.startsWith(year)) return false;
      if (!q) return true;
      return (
        talk.title.toLowerCase().includes(q) ||
        talk.event.toLowerCase().includes(q) ||
        talk.description.toLowerCase().includes(q)
      );
    });

    return {
      total: matched.length,
      talks: matched.slice(0, limit).map((talk) => ({
        date: talk.date,
        title: talk.title,
        event: talk.event,
        url: talk.links[0]?.url,
      })),
    };
  },
});

export const siteWebMCPTools = [
  getProfileTool,
  searchPostsTool,
  listProjectsTool,
  listTalksTool,
] as const;
