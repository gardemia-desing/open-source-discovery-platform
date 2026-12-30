import type { Metadata } from "next";
import { describe, expect, it } from "vitest";
import { metadata as faq } from "@/app/faq/page";
import { metadata as guidelines } from "@/app/guidelines/page";
import { metadata as newToOpenSource } from "@/app/new-to-open-source/page";
import { metadata as home } from "@/app/page";
import { metadata as privacy } from "@/app/privacy/page";
import { generateMetadata } from "@/app/projects/[slug]/page";
import { metadata as projects } from "@/app/projects/page";
import { metadata as submitProject } from "@/app/submit-project/page";
import {
  getProjectPath,
  getProjects,
  getProjectSearchDescription,
} from "@/lib/projects";
import { sharedOpenGraph, siteDescription, siteName } from "@/lib/site";

const pages: [string, Metadata][] = [
  ["/", home],
  ["/projects", projects],
  ["/submit-project", submitProject],
  ["/guidelines", guidelines],
  ["/privacy", privacy],
  ["/faq", faq],
  ["/new-to-open-source", newToOpenSource],
];

describe("page metadata", () => {
  it.each(pages)("%s has its own address and link preview", (path, page) => {
    expect(page.alternates?.canonical).toBe(path);
    expect(page.openGraph).toMatchObject({
      ...sharedOpenGraph,
      url: path,
      description: page.description,
    });
  });

  it("gives every page its own description", () => {
    const descriptions = pages.map(([, page]) => page.description);
    expect(new Set([siteDescription, ...descriptions]).size).toBe(
      pages.length + 1,
    );
  });

  it("says a project is looking for contributors in search results", async () => {
    const project = getProjects()[0];
    const path = getProjectPath(project);
    const title = `Contribute to ${project.name}`;
    const description = getProjectSearchDescription(project);
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: project.slug }),
      searchParams: Promise.resolve({}),
    });
    expect(metadata.title).toEqual({ absolute: title });
    expect(metadata.description).toBe(description);
    expect(description.endsWith(project.description)).toBe(true);
    expect(metadata.alternates?.canonical).toBe(path);
    expect(metadata.openGraph).toMatchObject({
      url: path,
      title,
      description,
      images: {
        url: `${path}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `${project.name}, listed on ${siteName}`,
      },
    });
  });
});
