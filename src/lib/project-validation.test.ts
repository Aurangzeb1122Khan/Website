import { describe, expect, it } from "vitest";

import {
  PROJECT_LIMITS,
  initialProjectState,
  parseFeatured,
  parseIsPublic,
  parseSortOrder,
  readProjectFields,
  validateProject,
  type ProjectFields,
} from "@/lib/project-validation";

const base: ProjectFields = {
  title: "Valid Project",
  description: "A valid description with enough detail.",
  status: "Completed",
  category: "Web",
  highlights: "Built with Next.js and Supabase.",
  screenshot_path: "/images/projects/foo.png",
  sort_order: "0",
  featured: "on",
  is_public: "on",
  github_url: "https://github.com/user/repo",
  live_url: "https://demo.example.com",
  tech_stack: "Next.js, Supabase",
};

function makeForm(values: Partial<ProjectFields> = {}): FormData {
  const formData = new FormData();
  formData.set("title", values.title ?? "");
  formData.set("description", values.description ?? "");
  formData.set("status", values.status ?? "");
  formData.set("category", values.category ?? "");
  formData.set("highlights", values.highlights ?? "");
  formData.set("screenshot_path", values.screenshot_path ?? "");
  formData.set("sort_order", values.sort_order ?? "");
  formData.set("featured", values.featured ?? "");
  formData.set("is_public", values.is_public ?? "");
  formData.set("github_url", values.github_url ?? "");
  formData.set("live_url", values.live_url ?? "");
  formData.set("tech_stack", values.tech_stack ?? "");
  return formData;
}

describe("validateProject", () => {
  it("accepts a fully valid project", () => {
    expect(validateProject(base)).toEqual({});
  });

  it("rejects empty required fields", () => {
    const errors = validateProject({
      ...base,
      title: "",
      description: "",
      status: "",
      category: "",
      highlights: "",
      screenshot_path: "",
      sort_order: "",
      featured: "",
      is_public: "",
    });
    expect(errors.title).toBeDefined();
    expect(errors.description).toBeDefined();
    expect(errors.status).toBeDefined();
    expect(errors.category).toBeDefined();
    expect(errors.highlights).toBeDefined();
    expect(errors.screenshot_path).toBeDefined();
    expect(errors.sort_order).toBeDefined();
  });

  it("rejects invalid status", () => {
    const errors = validateProject({ ...base, status: "In Progress" });
    expect(errors.status).toBeDefined();
  });

  it("rejects title over the limit", () => {
    const errors = validateProject({ ...base, title: "a".repeat(PROJECT_LIMITS.title + 1) });
    expect(errors.title).toBeDefined();
  });

  it("rejects description over the limit", () => {
    const errors = validateProject({ ...base, description: "a".repeat(PROJECT_LIMITS.description + 1) });
    expect(errors.description).toBeDefined();
  });

  it("rejects category over the limit", () => {
    const errors = validateProject({ ...base, category: "a".repeat(PROJECT_LIMITS.category + 1) });
    expect(errors.category).toBeDefined();
  });

  it("rejects highlights over the limit", () => {
    const errors = validateProject({ ...base, highlights: "a".repeat(PROJECT_LIMITS.highlights + 1) });
    expect(errors.highlights).toBeDefined();
  });

  it("rejects screenshot path that is not a local image path", () => {
    const badPaths = ["images/projects/foo.png", "http://example.com/foo.png", "foo.png", "//images/foo.png", "/images//foo.png"];
    for (const path of badPaths) {
      const errors = validateProject({ ...base, screenshot_path: path });
      expect(errors.screenshot_path).toBeDefined();
    }
  });

  it("rejects sort order that is not a whole number 0-9999", () => {
    for (const sortOrder of ["-1", "10000", "abc", "1.5"]) {
      const errors = validateProject({ ...base, sort_order: sortOrder });
      expect(errors.sort_order).toBeDefined();
    }
  });

  it("rejects invalid featured/is_public values", () => {
    const errors = validateProject({ ...base, featured: "maybe", is_public: "yes" });
    expect(errors.featured).toBeDefined();
    expect(errors.is_public).toBeDefined();
  });

  it("accepts empty featured/is_public values", () => {
    const errors = validateProject({ ...base, featured: "", is_public: "" });
    expect(errors.featured).toBeUndefined();
    expect(errors.is_public).toBeUndefined();
  });

  it("rejects github_url not using https://github.com/", () => {
    const errors = validateProject({ ...base, github_url: "http://github.com/user/repo" });
    expect(errors.github_url).toBeDefined();
    const errors2 = validateProject({ ...base, github_url: "https://gitlab.com/user/repo" });
    expect(errors2.github_url).toBeDefined();
    const errors3 = validateProject({ ...base, github_url: "https://bitbucket.org/user/repo" });
    expect(errors3.github_url).toBeDefined();
  });

  it("rejects live_url not using https://", () => {
    const errors = validateProject({ ...base, live_url: "http://demo.example.com" });
    expect(errors.live_url).toBeDefined();
    const errors2 = validateProject({ ...base, live_url: "ftp://demo.example.com" });
    expect(errors2.live_url).toBeDefined();
  });

  it("rejects more than 12 tech stack items", () => {
    const stack = Array.from({ length: 13 }, (_, i) => `stack${i}`).join(",");
    const errors = validateProject({ ...base, tech_stack: stack });
    expect(errors.tech_stack).toBeDefined();
  });

  it("rejects a tech stack item over 40 characters", () => {
    const errors = validateProject({ ...base, tech_stack: "a".repeat(41) });
    expect(errors.tech_stack).toBeDefined();
  });

  it("accepts empty optional urls", () => {
    const errors = validateProject({ ...base, github_url: "", live_url: "" });
    expect(errors.github_url).toBeUndefined();
    expect(errors.live_url).toBeUndefined();
  });
});

describe("parseSortOrder", () => {
  it("parses valid sort orders", () => {
    expect(parseSortOrder("0")).toBe(0);
    expect(parseSortOrder("9999")).toBe(9999);
    expect(parseSortOrder("  42  ")).toBe(42);
    expect(parseSortOrder("")).toBe(0);
  });

  it("returns null for invalid sort orders", () => {
    expect(parseSortOrder("-1")).toBeNull();
    expect(parseSortOrder("10000")).toBeNull();
    expect(parseSortOrder("abc")).toBeNull();
    expect(parseSortOrder("1.5")).toBeNull();
  });

  it("treats whitespace-only sort order as 0", () => {
    expect(parseSortOrder("   ")).toBe(0);
  });
});

describe("parseFeatured", () => {
  it("parses featured values", () => {
    expect(parseFeatured("on")).toBe(true);
    expect(parseFeatured("true")).toBe(true);
    expect(parseFeatured("false")).toBe(false);
    expect(parseFeatured("maybe")).toBeNull();
  });

  it("treats whitespace-only featured as true", () => {
    expect(parseFeatured("   ")).toBe(true);
  });
});

describe("parseIsPublic", () => {
  it("parses is_public values", () => {
    expect(parseIsPublic("on")).toBe(true);
    expect(parseIsPublic("true")).toBe(true);
    expect(parseIsPublic("")).toBe(true);
    expect(parseIsPublic("false")).toBe(false);
    expect(parseIsPublic("maybe")).toBeNull();
  });

  it("treats whitespace-only is_public as true", () => {
    expect(parseIsPublic("   ")).toBe(true);
  });
});

describe("readProjectFields", () => {
  it("reads all fields from FormData", () => {
    const formData = makeForm(base);
    expect(readProjectFields(formData)).toEqual(base);
  });

  it("returns empty strings for missing fields", () => {
    const formData = new FormData();
    expect(readProjectFields(formData)).toEqual({
      title: "",
      description: "",
      status: "",
      category: "",
      highlights: "",
      screenshot_path: "",
      sort_order: "",
      featured: "",
      is_public: "",
      github_url: "",
      live_url: "",
      tech_stack: "",
    });
  });
});

describe("initialProjectState", () => {
  it("has the expected initial shape", () => {
    expect(initialProjectState).toEqual({
      status: "idle",
      message: "",
      errors: {},
    });
  });
});

describe("PROJECT_LIMITS", () => {
  it("has expected limit values", () => {
    expect(PROJECT_LIMITS.title).toBe(160);
    expect(PROJECT_LIMITS.description).toBe(1000);
    expect(PROJECT_LIMITS.category).toBe(60);
    expect(PROJECT_LIMITS.highlights).toBe(400);
    expect(PROJECT_LIMITS.techStackItem).toBe(40);
    expect(PROJECT_LIMITS.techStackMax).toBe(12);
  });
});
