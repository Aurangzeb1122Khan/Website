-- Idempotent: safe to run multiple times.
CREATE UNIQUE INDEX IF NOT EXISTS ux_courses_semester_name_ci
  ON courses (semester_id, lower(name));