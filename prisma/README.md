# Prisma schema for NEXUS

This directory mirrors the SQL migrations under `migrations/006_*.sql` ... `migrations/016_*.sql`.

- Tables, columns, FKs, and uniqueness are modeled in `schema.prisma`.
- SQL-only objects (CHECK constraints, RLS policies, triggers, PL/pgSQL functions from migrations 002/004/005, the `set_updated_at` trigger, and partial indexes) are NOT representable in Prisma's schema language. They remain owned by the SQL migrations and must be applied directly to the database. Do not run `prisma migrate dev`/`migrate reset` against a database that already has these objects without baselining first (see Phase 3 of the adoption plan).
- `prisma db pull` can be used to introspect the live database to verify drift.
- Do not print or log `DATABASE_URL`.
