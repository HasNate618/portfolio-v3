import { site } from "@/data/site";
import { renderMarkdown, stripLeadingH1 } from "@/lib/markdown";
import type { Page } from "@/lib/content";
import { ExperienceMetaRow } from "@/components/ExperienceMetaRow";
import { ProjectMetaRow } from "@/components/ProjectMetaRow";
import { monthYear } from "@/lib/dates";

/**
 * A `## Group` section, split into its `### Name` subsections and keyed by
 * that heading. Callers look each body up by name (the role's org, the
 * project's name), never by position: the content file and site.ts list the
 * jobs in different orders, and pairing by index once put each job's bullets
 * under the other job's heading.
 */
export function subsections(body: string, group: string): Map<string, string> {
  const part = body.split(/^## /m).find((chunk) => chunk.split("\n")[0].trim() === group);
  const out = new Map<string, string>();
  if (!part) return out;
  for (const chunk of part.split(/^### /m).slice(1)) {
    const name = chunk.split("\n")[0].trim();
    out.set(name, chunk.slice(chunk.indexOf("\n") + 1).trim());
  }
  return out;
}

function Body({ source }: { source: string }) {
  if (!source) return null;
  return (
    <div
      className="rich-text mt-3 max-w-[80ch] leading-relaxed"
      dangerouslySetInnerHTML={{ __html: renderMarkdown(source) }}
    />
  );
}

export function ResumeView({ page }: { page: Page }) {
  const education = site.identity.education;
  const body = stripLeadingH1(page.body, page.title);
  const roleBodies = subsections(body, "Experience");
  const projectBodies = subsections(body, "Projects");

  const roles = site.experience.filter((role) => role.onResume);
  // Sorted by `order`, the same sequence the PDF's manifest lists. The array
  // order in site.ts is a different one, so filtering alone put the page's
  // projects out of step with the PDF as soon as PartCraft was added.
  const projects = site.projects
    .filter((project) => project.onResume)
    .slice()
    .sort((a, b) => a.order - b.order);
  const skills = page.skills ?? [];

  const contactLinks = site.contact.links.filter((link) =>
    ["Portfolio", "GitHub", "LinkedIn"].includes(link.label)
  );

  return (
    <article>
      {/*
       * The PDF link belongs to the title, not above it: a lone button
       * floating over the heading read as a stray element. On the title row
       * it answers the page's natural first question — "can I have this as
       * a file?" — at the moment it is asked.
       */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl">{page.title}</h1>
        {/*
         * Filled like the chat button, not outlined: this is the one thing a
         * reader comes to this page to do, and an outlined pill next to a
         * heading read as decoration.
         */}
        <a
          href="/Nathan_Espejo_Resume.pdf"
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition-opacity hover:opacity-85"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
          </svg>
          Download PDF
        </a>
      </div>

      <p className="mt-4 flex flex-wrap gap-x-2 text-sm text-muted">
        <a href={`mailto:${site.contact.email}`} className="hover:text-accent">
          {site.contact.email}
        </a>
        {contactLinks.map((link) => (
          <span key={link.href}>
            <span aria-hidden="true">·</span>{" "}
            <a href={link.href} className="hover:text-accent">
              {link.href.replace(/^https?:\/\//, "")}
            </a>
          </span>
        ))}
      </p>

      <section className="mt-10">
        <h2 id="education" className="section-label">
          Education
        </h2>
        <p className="mt-3 max-w-[80ch] leading-relaxed">
          <span className="font-medium text-fg">
            {education.school} · {education.location}
          </span>
          <br />
          {education.degree}, {education.honors} · {monthYear(education.start)} to{" "}
          {monthYear(education.end)} (expected)
        </p>
      </section>

      <section className="mt-10">
        <h2 id="experience" className="section-label">
          Experience
        </h2>
        {roles.map((role) => (
          <div key={role.org} className="mt-6">
            <h3 className="font-medium text-fg">
              {role.role} · {role.org}
            </h3>
            <div className="mt-1">
              {/* The heading already names the role, so the meta row skips it. */}
              <ExperienceMetaRow org={role.org} showRole={false} />
            </div>
            <Body source={roleBodies.get(role.org) ?? ""} />
          </div>
        ))}
      </section>

      <section className="mt-10">
        <h2 id="projects" className="section-label">
          Projects
        </h2>
        {projects.map((project) => (
          <div key={project.id} className="mt-6">
            <h3 className="font-medium text-fg">{project.name}</h3>
            <div className="mt-1">
              <ProjectMetaRow projectId={project.id} />
            </div>
            <Body source={projectBodies.get(project.name) ?? ""} />
          </div>
        ))}
      </section>

      <section className="mt-10">
        <h2 id="hackathon-awards" className="section-label">
          Hackathon Awards
        </h2>
        <p className="mt-3 max-w-[80ch] leading-relaxed">
          {site.hackathons.awards} awards across {site.hackathons.entered} hackathons.
        </p>
        <ul className="mt-3 flex max-w-[80ch] list-disc flex-col gap-1 pl-5 leading-relaxed">
          {site.awards.map((award) => (
            <li key={`${award.event}-${award.year}`}>
              {award.prize} · {award.event} ({award.project})
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 id="technical-skills" className="section-label">
          Technical Skills
        </h2>
        {skills.map((group) => (
          <p key={group.group} className="mt-3 max-w-[80ch] leading-relaxed">
            <span className="font-medium text-fg">{group.group}:</span> {group.items.join(", ")}
          </p>
        ))}
      </section>
    </article>
  );
}
