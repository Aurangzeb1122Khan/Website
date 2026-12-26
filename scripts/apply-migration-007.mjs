import { Pool } from "pg";
import { readFileSync } from "fs";
import path from "path";

// Applies migrations/007_security_constraints.sql (idempotent) to the live DB.
// DATABASE_URL comes from the environment (.env.local), never printed.
const sql = readFileSync(path.resolve("migrations/007_security_constraints.sql"), "utf8");

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("Missing DATABASE_URL in environment.");
  process.exit(1);
}

const pool = new Pool({ connectionString, max: 1 });

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(sql);
    await client.query("COMMIT");
    console.log("Migration 007 applied successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Migration 007 failed:", err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

void main();
