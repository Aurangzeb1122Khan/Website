import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/postgres", () => ({
  pool: { query: vi.fn() },
}));

vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

import { pool } from "@/lib/postgres";
import { getPublicCv } from "./public-cv";

describe("getPublicCv", () => {
  beforeEach(() => {
    vi.mocked(pool.query).mockReset();
  });

  it("queries only published items and never surfaces drafts/hidden", async () => {
    vi.mocked(pool.query).mockResolvedValue({
      rows: [
        {
          section: "profile",
          status: "published",
          position: 0,
          title: "Profile",
          body: {
            name: "Test User",
            headline: "Headline",
            summary: "Summary",
            social: [],
          },
        },
        {
          section: "projects",
          status: "published",
          position: 0,
          title: "Published project",
          body: { description: "desc", tech: ["ts"], highlights: "hl" },
        },
      ],
      rowCount: 2,
    } as never);

    const cv = await getPublicCv();
    const sql = vi.mocked(pool.query).mock.calls[0][0] as string;
    expect(sql).toContain("status = 'published'");
    expect(cv.projects.map((p) => p.title)).toEqual(["Published project"]);
    expect(cv.projects).toHaveLength(1);
  });
});
