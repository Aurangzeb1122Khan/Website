# Frontend pages

What each page does. How it looks is up to you: keep your own design. **Core** pages come first, the rest only exist if you pick that add-on.

## Public pages
| Route | Page | What it does | |
|---|---|---|---|
| `/` | CV | Hero, then every section in the order set in the admin, then contact. Menu links jump to sections and mark the current one | Core |
| anything else | Not found | Short message and a link back to the CV | Core |
| `/privacy` | Privacy | What the site stores: contact messages, analytics, AI questions | Core if you store any visitor data |
| `/l/:token` | Private link | Same CV components, limited to that link's sections and items, with an intro line. Unknown, expired and revoked all show one "not available" page | Add-on 8 |
| `/changelog` | Changelog | Published releases with their public notes, newest first | Add-on 9 |
| `/blog`, `/blog/:slug` | Blog | List of posts, then one post with its related CV items | Add-on 13 |

### What the CV page contains
| Part | Content and behaviour |
|---|---|
| Hero | Name, headline, summary, location, availability, photo, social links, download button, computed stats (add-on 1) |
| Experience | Role, organization, dates with computed length, summary. Highlights and links behind "Details". Skills shown as a short list with "+n more" |
| Projects | Name, summary, context, dates, skills, demo and code links. Featured ones first |
| Skills | Grouped by category. Opening a skill shows its evidence (add-on 2) |
| Education | Qualification, institution, dates, grade, subject grades, coursework |
| Certifications | Name, issuer, dates, "expired" when past, verify link, certificate viewer |
| Endorsements | Quote, author, role, relationship (add-on 11) |
| Beyond work | Activity, short text, links |
| Contact | Form with sending, sent and failed states. The text stays in the form if sending fails |
| Overlays | Recruiter mode dialog (add-on 7), AI chat panel (add-on 14), image and PDF viewer |

## Admin pages (all behind login)
| Route | Page | What it does | |
|---|---|---|---|
| `/admin` | Overview | New messages, shortcuts to each area, unpublished changes if you have releases | Core |
| `/admin/profile` | Profile | Name, headline, summary, photo, social links, section order and headings | Core |
| `/admin/sections/:section` | Item list | Items with their state, drag or arrow reorder, search, add button | Core |
| `/admin/sections/:section/:id` | Item editor | Form for that section, state control, delete | Core |
| `/admin/skills` | Skills | Skills by category, manage categories, other names, "no evidence" flag | Core |
| `/admin/media` | Media | Upload, preview, description, replace, delete, "used in" list | Core |
| `/admin/messages` | Messages | Contact inbox: read, archive, delete, reply by email | Core |
| `/admin/settings` | Settings | Feature switches, backup and restore | Add-ons 3, 4 |
| `/admin/preview` | Preview | The CV page with saved changes that are not public yet | Add-on 5 |
| `/admin/pdf` | PDF maker | Pick sections and items, download a custom PDF | Add-on 6, bigger version |
| `/admin/links`, `/admin/links/:id` | Private links | List with state and opens, editor, copy, revoke, activity | Add-on 8 |
| `/admin/releases` | Releases | Pending changes, publish, history, rollback | Add-on 9 |
| `/admin/analytics` | Analytics | 7, 30 and 90 days: visitors, views, sections, downloads, referrers | Add-on 10 |
| `/admin/posts`, `/admin/posts/:id` | Posts | Write, preview, publish, unpublish | Add-on 13 |
| `/admin/ai` | AI questions | What visitors asked, result, rough cost | Add-on 14 |

## Frontend parts worth sharing
- One set of section components used by the CV page, preview and private links. They take a `PublicCv` object and never fetch by themselves.
- One set of form fields for all editors: text, long text, month, list of lines, link list, skill picker, file picker.
- One confirm dialog, one notification system, one loading state and one API client that handles "signed out" and "changed in another tab" in a single place.
