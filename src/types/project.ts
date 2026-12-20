export type NexusProject = {
  id: number;
  title: string;
  description: string | null;
  status: string | null;
  created_at: string;
  category?: string | null;
  highlights?: string | null;
  screenshot_path?: string | null;
  sort_order?: number | null;
  featured?: boolean;
  is_public?: boolean;
  github_url?: string | null;
  live_url?: string | null;
  tech_stack?: string[] | null;
};