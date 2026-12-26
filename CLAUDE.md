<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Working rules
- NEVER invent personal data: no URLs, social handles, domains, metrics, achievements, testimonials, documents or images. If real data is needed, write a visible `TODO(me): ...` comment and list it in your final report so I can supply it.
- Do not silence lint with eslint-disable or setTimeout. Fix the cause.
- Do not add dependencies except the ones I name in the task.
- Work in small steps. After EVERY step run `npm run lint`, `npx tsc --noEmit` and `npm run build`, and paste the real output. If a command fails, stop and explain.
- At the end report: files changed, why, anything you could not verify.
- Never read or print .env.local.
- Running database commands (psql, Prisma Console, etc.) is allowed. Never print or log connection strings or secret values.