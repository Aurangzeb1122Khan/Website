-- Idempotent: safe to run multiple times.
CREATE TABLE IF NOT EXISTS semesters (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  gpa NUMERIC(3,2),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','in_progress')),
  sort_order INT NOT NULL DEFAULT 0,
  is_public BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  semester_id INT NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
  code TEXT,
  name TEXT NOT NULL,
  credits INT,
  grade TEXT,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','in_progress')),
  sort_order INT NOT NULL DEFAULT 0,
  is_public BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_courses_semester_id ON courses(semester_id);

-- updated_at trigger (optional, best-effort)
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_semesters_updated ON semesters;
CREATE TRIGGER trg_semesters_updated BEFORE UPDATE ON semesters
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_courses_updated ON courses;
CREATE TRIGGER trg_courses_updated BEFORE UPDATE ON courses
FOR EACH ROW EXECUTE FUNCTION set_updated_at();