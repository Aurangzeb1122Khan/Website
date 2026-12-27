# Backend structure

Written without a framework in mind. In Next.js these are route handlers or server actions, in Express or Nest they are controllers. Map it onto what you have. Do not restructure working code just to match this.

## Layers
```
request
  -> route       parse input, check login, call a service, return JSON
  -> service     the rules: states, ordering, versions, who may see what
  -> data        Prisma queries
```
Routes contain no rules and services know nothing about HTTP. The rules can then be tested without a server.

## Suggested folders
```
server/
  routes/
    public/        config, contact, events, links, ai
    admin/         profile, items, skills, media, messages, settings, ...
  services/
    publicCv.ts    getPublicCv(), the only source of public data
    items.ts       create, update, change state, reorder, delete
    media.ts       upload permission, check, replace, delete
    contact.ts     save message, then send email
    (one file per add-on: links, releases, analytics, pdf, ai)
  lib/
    db.ts          the Prisma client, created once
    auth.ts        requireAdmin()
    validate.ts    parse with Zod, return field errors
    errors.ts      error types and the shared error reply
    rateLimit.ts
  jobs/            hourly: scheduled items, stale uploads, old rate limit rows
shared/
  schemas/         Zod schemas used by both forms and API
  types/           PublicCv, item types, error shape
```

## Public API
| Method and path | Does | |
|---|---|---|
| `GET /api/cv` | Returns `getPublicCv()`. Not needed if the server renders the page | Core |
| `POST /api/contact` | Validate, rate limit, save, email | Core |
| `GET /api/config` | Public feature switches only | Add-on 4 |
| `GET /api/cv.pdf` | PDF of the public CV. Cache it, do not render it on every request | Add-on 6 |
| `GET /api/links/:token` | CV view for one private link, counts the open | Add-on 8 |
| `POST /api/events` | Page and section views in small batches | Add-on 10 |
| `POST /api/ai/chat` | Ask my CV | Add-on 14 |

## Admin API (every route calls `requireAdmin()`)
| Method and path | Does | |
|---|---|---|
| `GET` `PUT /api/admin/profile` | Read and save the profile | Core |
| `GET` `POST /api/admin/items?section=` | List a section, create a draft at the end | Core |
| `GET` `PUT` `DELETE /api/admin/items/:id` | One item. `PUT` saves content only | Core |
| `PUT /api/admin/items/:id/status` | Change state, kept apart from saving content | Core |
| `PUT /api/admin/items/order` | `{ section, ids }`, full new order | Core |
| `/api/admin/skills`, `/skill-categories` | Same pattern | Core |
| `POST /api/admin/media` | Check type and size, give upload permission or take the file | Core |
| `POST /api/admin/media/:id/complete` | Check the stored file, mark it ready (direct uploads only) | Core |
| `GET` `PUT` `DELETE /api/admin/media/:id` | Details, description, delete unless in use | Core |
| `GET` `PUT` `DELETE /api/admin/messages/:id` | Inbox | Core |
| `GET /api/admin/export`, `POST /import` | Backup and restore | Add-on 3 |
| `GET` `PUT /api/admin/settings` | Feature switches | Add-on 4 |
| `GET /api/admin/preview` | What would go public next | Add-on 5 |
| `/api/admin/links` | Create, edit, revoke, activity | Add-on 8 |
| `GET /api/admin/releases/pending` | Differences from the live release | Add-on 9 |
| `POST /api/admin/releases`, `/:id/rollback` | Publish, roll back | Add-on 9 |
| `GET /api/admin/analytics?from=&to=` | Daily totals | Add-on 10 |
| `/api/admin/posts`, `/:id/publish` | Blog | Add-on 13 |

## One error shape
```json
{ "error": "VALIDATION_ERROR", "message": "Check the marked fields", "details": [{ "field": "title", "problem": "Required" }] }
```
| Status | When |
|---|---|
| 400 | Bad input |
| 401 / 403 | Signed out / signed in but not the admin |
| 404 | Missing, or a switched-off feature, or a dead private link |
| 409 | Changed in another tab, or a file still in use |
| 429 | Rate limit |
| 500 | Anything unexpected. Log the details, send a general message |

## How three main flows run
**Save an item:** check login, validate, update where id and version match, 409 if nothing matched, return the new version.

**Send a contact message:** check the honeypot, rate limit, validate, save, reply "received". Send the email, and if it fails mark the message so the inbox shows it. On serverless hosting make sure the email is really sent before the function stops: await it, or use the platform's background task feature.

**Upload a file straight to storage:** the admin asks for permission, the server creates a "not ready" record with its own file name, the browser uploads, then the server checks size and type and marks it ready. A cleanup job removes records that never became ready.

## Tests that earn their keep
- Drafts and hidden items never appear in `getPublicCv()`.
- Every admin route returns 401 when signed out. Loop over the route list so new routes are covered.
- An old version number gives 409.
- Reorder rejects a list with missing or foreign ids.
- Years of experience with overlapping and current jobs.
