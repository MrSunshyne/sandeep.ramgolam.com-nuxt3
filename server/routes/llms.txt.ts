import { defineEventHandler, setHeader } from "h3";
import { buildSiteIndex } from "../utils/site-index";

export default defineEventHandler(async (event) => {
  const index = await buildSiteIndex(event);
  const { profile, howIWork, employment, stack, projects, posts, talks } =
    index;

  const currentRoles = employment.filter((job) => job.date_end === "Present");
  const activeProjects = projects.filter((p) => p.status === "active");
  const recentTalks = talks.slice(0, 15);
  const recentPosts = posts.slice(0, 15);

  const lines: string[] = [
    `# ${profile.name}`,
    "",
    `> ${profile.summary}`,
    "",
    `- Website: ${profile.website}`,
    `- Location: ${profile.location}`,
    `- Building for the web since: ${profile.since}`,
    `- Email: ${profile.email}`,
    `- GitHub: ${profile.links.github}`,
    `- Hugging Face: ${profile.links.huggingface}`,
    `- Google Developer Expert (Web): ${profile.links.gde}`,
    `- LinkedIn: ${profile.links.linkedin}`,
    `- X: ${profile.links.x}`,
    "",
    "## How I work",
    "",
    ...howIWork.map((item) => `- **${item.title}**: ${item.text}`),
    "",
    "## Current roles",
    "",
    ...currentRoles.map((job) => {
      const site = job.company_website ? ` (${job.company_website})` : "";
      const note = job.text ? ` — ${job.text}` : "";
      return `- **${job.company}**${site}: ${job.job_title} (${job.date_start} – ${job.date_end})${note}`;
    }),
    "",
    "## Stack",
    "",
    ...stack.map((item) => `- **${item.title}**: ${item.tech}`),
    "",
    `## Active projects (${activeProjects.length} active, ${projects.length} total)`,
    "",
    ...activeProjects.map(
      (project) =>
        `- [${project.name}](${project.url}) (${project.started.slice(0, 4)}): ${project.text}`,
    ),
    "",
    `## Recent talks (${talks.length} total)`,
    "",
    ...recentTalks.map((talk) => {
      const desc = talk.description ? ` — ${talk.description}` : "";
      const loc = talk.location ? `, ${talk.location}` : "";
      return `- ${talk.date} · **${talk.title}** (${talk.event}${loc})${desc}`;
    }),
    "",
    `## Recent blog posts (${posts.length} total)`,
    "",
    ...recentPosts.map((post) => {
      const excerpt = post.excerpt ? ` — ${post.excerpt}` : "";
      return `- [${post.title}](${post.url}) (${post.date})${excerpt}`;
    }),
    "",
    "## Pages",
    "",
    `- [About / CV](${profile.website}/about)`,
    `- [Blog](${profile.website}/blog/)`,
    `- [Talks](${profile.website}/talks/)`,
    `- [Events](${profile.website}/events/)`,
    `- [Projects](${profile.website}/timeline/?type=project)`,
    `- [Timeline](${profile.website}/timeline)`,
    `- [Subscribe](${profile.website}/subscribe/)`,
    "",
  ];

  setHeader(event, "content-type", "text/plain; charset=utf-8");
  return lines.join("\n");
});
