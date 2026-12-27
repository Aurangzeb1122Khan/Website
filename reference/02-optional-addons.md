# Optional add-ons

None of these are required. Two or three finished well beat ten half done.

Effort is a rough guess for someone who has the core working: **S** is about a day or less, **M** a few days, **L** a week or more.

| # | Add-on | Effort | Needs | Why bother |
|---|---|---|---|---|
| 1 | Computed stats | S | core | Always correct numbers in the hero |
| 2 | Evidence-linked skills | S | core | Shows proof instead of a plain skill list |
| 3 | JSON backup and restore | S | core | Safety net before big edits |
| 4 | Feature switches | S | core | Turn extras on or off without a deploy |
| 5 | Preview page | S | core | See saved drafts as the real page |
| 6 | PDF CV | M | core | Same data as the site, never out of sync |
| 7 | Recruiter mode | S/M | 2 | Paste a job description, matching skills light up |
| 8 | Private tailored links | M | Hidden state | A different CV view per company |
| 9 | Releases, changelog, rollback | M/L | core | Edit quietly, publish when ready, undo |
| 10 | Analytics dashboard | M/L | core | Views, sections read, downloads |
| 11 | Endorsements | S | core | Quotes from people you worked with |
| 12 | Scheduled items | S/M | a cron job | Goes live at a set time |
| 13 | Blog | M | core | Longer writing linked to CV items |
| 14 | Ask my CV (AI chat) | M | 4 | Visitors ask questions about your CV |
| 15 | Skill graph | M | 2 | Visual map of skills and where you used them |

**Suggested first three:** 2, 6 and 8. They are useful in a real job search and easy to show in a demo.
**Decide early:** 9 changes how the public page reads its data. If you might want it, use `getPublicCv()` from day one.

---

### 1. Computed stats
Years of experience, project count, live project count, certifications. Merge overlapping date ranges so two jobs at once are not counted twice. Leave volunteering out unless an item says otherwise. Let the owner choose which stats show.

### 2. Evidence-linked skills
Experience, projects, education and certifications each link to skills. On the public page, opening a skill shows the items that prove it, and each one jumps to that item. Only count published items. In the admin, flag skills with no evidence.

### 3. JSON backup and restore
Export everything, drafts included, as one JSON file with the date and time in its name. Import validates the file, asks for confirmation and replaces the content in one transaction. Backups contain unpublished content, so keep both routes admin-only.

### 4. Feature switches
One settings row with a true/false per extra. Check it on the server as well as in the UI. If settings cannot be read, treat extras as off.

### 5. Preview page
An admin-only page that renders the public CV component with the content that would go live next. Reuse the same builder function. Turn off analytics, chat and form sending there.

### 6. PDF CV
Build it from `getPublicCv()`. Real selectable text in one column, so applicant tracking systems can read it. Options: a PDF library such as pdfmake or React PDF, or printing a page with a headless browser. A library is lighter to host. Bundle the fonts and test on the real host early, since this is where packaging problems show up.
*Bigger version:* a PDF maker in the admin where you pick sections and items for one application.

### 7. Recruiter mode
A visitor pastes a job description and matching skills are highlighted with the items that prove them. Do it all in the browser and say so: the text never leaves their device. Give each skill a list of other names ("JS" for JavaScript). Match whole words only. Take care with short names: "R" and "Go" should be case sensitive, and "C" must not match inside "C++".

### 8. Private tailored links
An unguessable address such as `/l/<token>`. For each link you choose sections, items, their order, an intro line and an expiry date.
- Published and hidden items can be picked, drafts cannot.
- Check expiry in code on every view. Expired, revoked and unknown links all give the same 404.
- Revoke links instead of deleting them, so the open history stays.
- Count opens on the server and optionally email yourself on the first one.
- Add `noindex`, and do not cache the response.

### 9. Releases, changelog, rollback
Edits stay private until you press Publish.
- **Publish:** build the public CV, save it as JSON in a `Release` row and point "live release" at it, in one transaction. The public page reads that JSON.
- **Pending changes:** compare what would go live now with the live JSON. Do not log edits, since an edit you undo should disappear.
- **Changelog:** choose which changes are listed publicly, each with a short note.
- **Rollback:** create a new release holding a copy of the older JSON. History is never rewritten.

With a relational database this is a table and a transaction. No workflow service or queue is needed.

### 10. Analytics dashboard
A hosted privacy-friendly tool is a fine shortcut. If you build it: page views, section views, downloads and link opens, stored as daily totals so the dashboard stays fast.
- No cookies. Count a visitor with an HMAC of date, IP and browser using a server secret. Never store the raw IP.
- Drop bots and exclude your own browser.
- Decide what each number means first. Views count every load, visitors count once a day.
- Say what you collect on a short privacy page.

### 11. Endorsements
Entered by you: author, role, relationship, text, date. Add a required "I have permission to show this" tick before one can be published. Can count as skill evidence.

### 12. Scheduled items
A fourth state with a date. An hourly job publishes what is due. Tell the admin it can take up to an hour.

### 13. Blog
Separate from CV items, with its own publish button. Markdown rendered without raw HTML. The address is fixed after the first publish so shared links keep working. Optional RSS feed.

### 14. Ask my CV (AI chat)
A CV is only a few thousand tokens, so put the whole public CV in the prompt. You do not need RAG or a vector database for this. Do it only if you want the practice.
- Send only `getPublicCv()`, or the link's own view on a private link. Never drafts.
- Instruct it to answer only from the CV and to say so when something is not there.
- Limit questions per visitor and per day for the whole site. The site-wide limit is what protects your bill.
- Treat answers as untrusted text: never render them as HTML.
- Put it behind a feature switch.

### 15. Skill graph
Items on one side, skills on the other, lines between them. Keep a list view as well and use it as the default on phones.
