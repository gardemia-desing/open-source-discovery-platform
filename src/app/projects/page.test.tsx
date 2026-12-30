import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Projects from "@/app/projects/page";
import { getProjects } from "@/lib/projects";

// Keep ProjectsBrowser suspended, as it is while the page loads (and with
// JavaScript off), so the test sees the Suspense fallback.
vi.mock("next/navigation", () => ({
  usePathname: () => "/projects",
  useSearchParams: () => {
    throw new Promise(() => {});
  },
}));

describe("projects page loading fallback", () => {
  it("shows the filter bar turned off, the count and the cards", () => {
    const projects = getProjects();
    render(<Projects />);

    expect(screen.getByLabelText("Search projects")).toBeDisabled();
    expect(screen.getByLabelText("Language")).toBeDisabled();
    expect(screen.getByLabelText("Kind of help")).toBeDisabled();
    expect(screen.getByLabelText("Topic")).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Clear filters" }),
    ).toBeDisabled();

    const count = screen.getByText(
      `${projects.length} ${projects.length === 1 ? "project" : "projects"} found`,
    );
    expect(count).toHaveClass("mt-4");

    // The cards are already there, under the same gap ProjectsBrowser uses.
    const firstCard = screen.getByRole("link", { name: projects[0].name });
    expect(firstCard).toBeInTheDocument();
    expect(firstCard.closest("ul")?.parentElement).toHaveClass("mt-8");
  });
});
