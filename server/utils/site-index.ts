import type { H3Event } from "h3";
import { queryCollection } from "@nuxt/content/server";
import {
  profile,
  howIWork,
  employment,
  education,
  stack,
} from "../../data/experience.js";
import { projects } from "../../data/projects/index.js";

export type IndexedPost = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  url: string;
};

export type IndexedTalk = {
  title: string;
  event: string;
  date: string;
  location: string;
  description: string;
  links: { title: string; url: string }[];
};

export type IndexedProject = {
  name: string;
  url: string;
  role: string[];
  company?: string;
  tech: string[];
  text: string;
  started: string;
  status: string;
  featured: boolean;
  homeFeatured: boolean;
};

export type SiteIndex = {
  generatedAt: string;
  profile: typeof profile;
  howIWork: typeof howIWork;
  employment: typeof employment;
  education: typeof education;
  stack: typeof stack;
  projects: IndexedProject[];
  posts: IndexedPost[];
  talks: IndexedTalk[];
};

function toIsoDate(raw: string): string {
  const isoMatch = /^(\d{4}-\d{2}-\d{2})/.exec(raw);
  if (isoMatch) return isoMatch[1];
  const usMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(raw.trim());
  if (usMatch) {
    const [, mm, dd, yyyy] = usMatch;
    return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
  }
  return raw;
}

export async function buildSiteIndex(event: H3Event): Promise<SiteIndex> {
  const [rawPosts, rawEvents] = await Promise.all([
    queryCollection(event, "blog")
      .where("visibility", "=", "public")
      .where("status", "=", "published")
      .order("date", "DESC")
      .all(),
    queryCollection(event, "events").all(),
  ]);

  const posts: IndexedPost[] = rawPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    date: toIsoDate(String(post.date)),
    excerpt: post.custom_excerpt ?? "",
    url: `${profile.website}/blog/${post.slug}`,
  }));

  const talks: IndexedTalk[] = rawEvents
    .filter((e) => e.published !== false && e.event_type?.includes("speaking"))
    .sort(
      (a, b) =>
        new Date(b.event_date).getTime() - new Date(a.event_date).getTime(),
    )
    .map((talk) => ({
      title: talk.talk_title || talk.topic || talk.event_name,
      event: talk.event_name,
      date: toIsoDate(talk.event_date),
      location: talk.location ?? "",
      description: talk.description ?? "",
      links: (talk.links ?? []).map((link) => ({
        title: link.title,
        url: link.url.startsWith("/")
          ? `${profile.website}${link.url}`
          : link.url,
      })),
    }));

  const normalizedProjects: IndexedProject[] = projects.map((project) => ({
    name: project.name,
    url: project.url,
    role: project.role ?? [],
    company: "company" in project ? project.company : undefined,
    tech: project.tech ?? [],
    text: project.text ?? "",
    started: project.started ?? "",
    status: project.status ?? "active",
    featured: Boolean(project.featured),
    homeFeatured: Boolean("homeFeatured" in project && project.homeFeatured),
  }));

  return {
    generatedAt: new Date().toISOString().slice(0, 10),
    profile,
    howIWork,
    employment,
    education,
    stack,
    projects: normalizedProjects,
    posts,
    talks,
  };
}
