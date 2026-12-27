# CV website feature pack

Notes from a finished dynamic CV site, written so they fit any stack. It covers features, pages, backend structure and lessons. There is no source code or visual design from that site in here: keep your own look.

## How to use it
1. Unzip into a `reference/` folder in your project. Commit your own work first.
2. Open `PROMPT.md` and paste the prompt into Claude Code.
3. Answer its questions, pick your add-ons, approve the plan.

## Files
| File | What it is |
|---|---|
| `PROMPT.md` | The prompt to paste |
| `01-core-features.md` | The 8 features to finish first |
| `02-optional-addons.md` | 15 extras with effort and dependencies. Pick a few, skip the rest |
| `03-frontend-pages.md` | Every public and admin page and what it does |
| `04-backend-structure.md` | Layers, folders, API routes, errors, main flows |
| `05-data-model.md` | How the data fits together, with Prisma patterns |
| `schema-example.prisma` | Example models to borrow from. Do not paste it over your own schema |
| `06-security.md` | Checks for login, uploads, public forms and AI |
| `07-lessons.md` | Mistakes already made for you: admin, accessibility, SEO, speed, email |

## Three ideas worth taking even if you skip everything else
1. **One function builds the public CV.** Call it `getPublicCv()`. The page, PDF, JSON export, private links and AI chat all use it, so a draft cannot leak through a forgotten query.
2. **Store links in one direction.** An experience entry lists its skills. "Where was this skill used" is worked out from that, never stored twice.
3. **Compute numbers, never type them.** Years of experience and project counts come from the data, so they are never out of date.
