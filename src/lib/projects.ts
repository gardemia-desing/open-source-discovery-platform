import projectsData from "@/data/projects.json";
import type { Project } from "@/lib/projectHelpers";

export * from "@/lib/projectHelpers";

// JSON imports type `helpTypes` as plain strings, so narrow them here.
// The site owner checks each listing's help types when adding it.
const allProjects = projectsData as Project[];

export function getProjects(
  items: readonly Project[] = allProjects,
): Project[] {
  return [...items].sort((a, b) => {
    const byDate = b.addedOn.localeCompare(a.addedOn);
    if (byDate !== 0) {
      return byDate;
    }
    return b.id - a.id;
  });
}

export function getProjectLanguages(
  items: readonly Project[] = allProjects,
): string[] {
  return [
    ...new Set(
      items.map((p) => p.language).filter((v): v is string => Boolean(v)),
    ),
  ].sort((a, b) => a.localeCompare(b));
}

export function getProjectTopics(
  items: readonly Project[] = allProjects,
): string[] {
  return [...new Set(items.flatMap((p) => p.topics))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function getProjectBySlug(
  slug: string,
  items: readonly Project[] = allProjects,
): Project | undefined {
  return items.find((project) => project.slug === slug);
}

// Search results and link previews lead with the help a project needs, then
// its own description unchanged: "Help needed: code, design and testing. …"
export function getProjectSearchDescription(
  project: Pick<Project, "description" | "helpTypes">,
): string {
  if (project.helpTypes.length === 0) {
    return project.description;
  }
  const help =
    project.helpTypes.length === 1
      ? project.helpTypes[0]
      : `${project.helpTypes.slice(0, -1).join(", ")} and ${project.helpTypes.at(-1)}`;
  return `Help needed: ${help}. ${project.description}`;
}
