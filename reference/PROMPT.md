# The prompt

Unzip this pack into a `reference/` folder in your repo, open Claude Code there, and paste everything below the line.

---

Goal: Help me finish my dynamic CV website, where I edit content in an admin panel and the public page updates from the database. It is my real CV, so it must be reliable and safe to put online. Get the core features solid first, then add only the optional ones I pick.

Context: My project is already partly built and has its own stack (for example Prisma). My code is the source of truth. A friend finished a similar site and shared feature notes in `reference/`. Read my repo first, then these, in order: `README.md`, `01-core-features.md`, `02-optional-addons.md`, `03-frontend-pages.md`, `04-backend-structure.md`, `05-data-model.md`, `06-security.md`, `07-lessons.md`. The finished site is https://arhamyunus.com, useful for seeing features in action. It runs on AWS serverless services; I do not need to. I already have my own design, so keep it.

Done looks like:
1. A table of the 8 core features against my code: done, partly done or missing, with file paths. Do the same for the core pages and API routes.
2. A short table of the add-ons: effort in MY stack, what each depends on, and your pick of at most 3. I choose.
3. A build plan in small steps, core first, each one working and committed on its own.
4. After I approve the plan: build one step at a time, and stop after each so I can try it.

Avoid: replacing my framework, database, ORM, auth or hosting. Rewriting parts that already work. Building an add-on I did not pick. Changing my design, or copying that site's text, personal details or look. Resetting my database or running a destructive migration without asking me. Putting secrets in the code.

Check your work: after each step run the type check, the tests and the app, and tell me what you actually saw. For anything touching login, uploads or public forms, go through the matching list in `06-security.md` and report each point.

Before you start, ask me up to five questions about anything unclear.
