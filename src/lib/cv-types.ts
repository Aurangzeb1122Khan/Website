// Public CV types. These are the ONLY shapes the public site may render.
// Admin-only fields (status, version, internal ids) are intentionally absent.

export type CvItemStatus = "draft" | "published" | "hidden";

export type PublicProfile = {
  name: string;
  headline: string;
  summary: string;
  location?: string;
  availability?: string;
  photoUrl?: string;
  social: { label: string; href: string }[];
};

export type PublicProject = {
  id: string;
  title: string;
  description?: string;
  category?: string;
  tech: string[];
  highlights?: string;
  githubUrl?: string;
  liveUrl?: string;
  screenshotPath?: string;
};

export type PublicSkill = {
  id: number;
  name: string;
  level?: string;
  categoryId?: number;
  categoryName?: string;
  evidenceItemIds: number[];
};

export type PublicCv = {
  profile: PublicProfile;
  projects: PublicProject[];
  skills: PublicSkill[];
  // Other sections populated by later steps; kept optional for incremental wiring.
  sections: string[];
};
