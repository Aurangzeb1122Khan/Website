export const PROJECT_LIMITS = {
  title: 160,
  description: 1000,
  category: 60,
  highlights: 400,
  techStackItem: 40,
  techStackMax: 12,
} as const;

export type ProjectFields = {
  title: string;
  description: string;
  status: string;
  category: string;
  highlights: string;
  screenshot_path: string;
  sort_order: string;
  featured: string;
  is_public: string;
  github_url: string;
  live_url: string;
  tech_stack: string;
};

export type ProjectErrors = Partial<Record<keyof ProjectFields, string>>;

export type ProjectFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: ProjectErrors;
};

export const initialProjectState: ProjectFormState = {
  status: "idle",
  message: "",
  errors: {},
};

const STATUS_OPTIONS = ["In Development", "Completed"];

export function validateProject(values: ProjectFields): ProjectErrors {
  const errors: ProjectErrors = {};

  const title = values.title.trim();
  const description = values.description.trim();
  const status = values.status.trim();
  const category = values.category.trim();
  const highlightsRaw = values.highlights.trim();
  const screenshotPath = values.screenshot_path.trim();
  const sortOrderRaw = values.sort_order.trim();
  const featuredRaw = values.featured.trim();
  const isPublicRaw = values.is_public.trim();
  const githubUrl = values.github_url.trim();
  const liveUrl = values.live_url.trim();
  const techStackRaw = values.tech_stack.trim();

  if (!title) errors.title = "Please enter a project title.";
  else if (title.length > PROJECT_LIMITS.title)
    errors.title = `Title must be ${PROJECT_LIMITS.title} characters or fewer.`;

  if (!description) errors.description = "Please enter a project description.";
  else if (description.length > PROJECT_LIMITS.description)
    errors.description = `Description must be ${PROJECT_LIMITS.description} characters or fewer.`;

  if (!status || !STATUS_OPTIONS.includes(status))
    errors.status = "Please choose a valid status.";

  if (!category) errors.category = "Please enter a category.";
  else if (category.length > PROJECT_LIMITS.category)
    errors.category = `Category must be ${PROJECT_LIMITS.category} characters or fewer.`;

  // Highlights is ONE plain-text sentence (max 400 characters). Never split on commas.
  if (!highlightsRaw) errors.highlights = "Please enter at least one highlight.";
  else if (highlightsRaw.length > PROJECT_LIMITS.highlights)
    errors.highlights = `Highlights must be ${PROJECT_LIMITS.highlights} characters or fewer.`;

  if (!screenshotPath) errors.screenshot_path = "Please enter a screenshot path.";
  else if (!/^\/[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*\.[A-Za-z0-9]+$/.test(screenshotPath))
    errors.screenshot_path = "Please enter a local image path (e.g. /images/projects/foo.png).";

  if (!sortOrderRaw) errors.sort_order = "Please enter a sort order.";
  else if (!/^\d+$/.test(sortOrderRaw))
    errors.sort_order = "Sort order must be a whole number.";
  else {
    const sortOrder = Number(sortOrderRaw);
    if (sortOrder < 0 || sortOrder > 9999)
      errors.sort_order = "Sort order must be between 0 and 9999.";
  }

  if (featuredRaw !== "" && featuredRaw !== "on" && featuredRaw !== "true" && featuredRaw !== "false")
    errors.featured = "Please choose whether this project is featured.";
  if (isPublicRaw !== "" && isPublicRaw !== "on" && isPublicRaw !== "true" && isPublicRaw !== "false")
    errors.is_public = "Please choose whether this project is public.";

  if (githubUrl) {
    try {
      const parsed = new URL(githubUrl);
      if (parsed.protocol !== "https:")
        errors.github_url = "GitHub URL must use https.";
      else if (!/^(https?:\/\/(www\.)?github\.com\/)/i.test(githubUrl))
        errors.github_url = "GitHub URL must point at github.com.";
      else if (githubUrl.length > 300)
        errors.github_url = "GitHub URL must be 300 characters or fewer.";
    } catch {
      errors.github_url = "Please enter a valid GitHub URL.";
    }
  }

  if (liveUrl) {
    try {
      const parsed = new URL(liveUrl);
      if (parsed.protocol !== "https:")
        errors.live_url = "Live URL must use https.";
      else if (/^(javascript:|data:)/i.test(liveUrl))
        errors.live_url = "Live URL must not use javascript: or data: schemes.";
      else if (liveUrl.length > 300)
        errors.live_url = "Live URL must be 300 characters or fewer.";
    } catch {
      errors.live_url = "Please enter a valid live URL.";
    }
  }

  const techStack = techStackRaw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  if (techStack.length > PROJECT_LIMITS.techStackMax)
    errors.tech_stack = `Maximum ${PROJECT_LIMITS.techStackMax} tech stack items.`;
  else {
    for (const t of techStack) {
      if (t.length > PROJECT_LIMITS.techStackItem) {
        errors.tech_stack = `Each tech stack item must be ${PROJECT_LIMITS.techStackItem} characters or fewer.`;
        break;
      }
    }
  }

  return errors;
}

export function readProjectFields(formData: FormData): ProjectFields {
  const read = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  return {
    title: read("title"),
    description: read("description"),
    status: read("status"),
    category: read("category"),
    highlights: read("highlights"),
    screenshot_path: read("screenshot_path"),
    sort_order: read("sort_order"),
    featured: read("featured"),
    is_public: read("is_public"),
    github_url: read("github_url"),
    live_url: read("live_url"),
    tech_stack: read("tech_stack"),
  };
}

export function parseSortOrder(value: string): number | null {
  const n = Number(String(value ?? "").trim());
  return Number.isSafeInteger(n) && n >= 0 && n <= 9999 ? n : null;
}

export function parseFeatured(value: string): boolean | null {
  const v = String(value ?? "").trim().toLowerCase();
  if (v === "" || v === "on" || v === "true") return true;
  if (v === "false") return false;
  return null;
}

export function parseIsPublic(value: string): boolean | null {
  const v = String(value ?? "").trim().toLowerCase();
  if (v === "" || v === "on" || v === "true") return true;
  if (v === "false") return false;
  return null;
}
