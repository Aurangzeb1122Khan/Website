# Core features

Finish these 8 before any add-on. Each has a "done when" you can test.

### 1. Public CV page driven by data
Sections: profile (hero), experience, projects, skills, education, certifications, beyond work, contact. Nothing about you is hardcoded in components. Empty sections disappear along with their menu entry.
**Done when:** changing a job title in the database changes the page with no code edit.

### 2. Admin login for one person
Only you can sign in. No public sign-up. Use a proven auth library or service, never your own password code. Turn on two-factor login if it is available.
**Done when:** every admin page and every admin API route refuses a signed-out request. Test the API directly, not only the page.

### 3. Add, edit and delete in every section
Same form pattern everywhere. Validate on the server with one shared schema (for example Zod) that the form also uses. Deletes ask for confirmation. Leaving with unsaved changes warns you.
**Done when:** bad input gives a clear message next to the field, and nothing half-saved lands in the database.

### 4. Item states
| State | Public page | Use |
|---|---|---|
| Draft | no | still writing |
| Published | yes | live |
| Hidden | no | finished, but kept off the public page |

Hidden looks unnecessary at first. It pays off if you later build private links (add-on 8).
**Done when:** drafts and hidden items appear nowhere public, including the raw API response and page source.

### 5. Reorder
Drag to reorder items inside a section, with up and down buttons as well for keyboard and phone users. Save the whole new order in one transaction.
**Done when:** the order survives a refresh and matches the public page.

### 6. Image and file uploads
Profile photo, project covers, certificate files. Keep files in object storage or a storage service and only their details in the database. Allow JPEG, PNG, WebP and PDF up to about 5 MB. Refuse to delete a file that is still in use.
**Done when:** a wrong type or an oversized file is rejected by the server, not only the browser.

### 7. Contact form with an inbox
Save the message first, then send yourself an email. If the email fails, the message is still in the admin inbox. Add a honeypot field and a rate limit.
**Done when:** a message arrives in both places, and rapid repeats get blocked.

### 8. Good on every screen
Light and dark theme that follows the device and remembers a manual choice. Keep your own design. No sideways scrolling at 360 px. Works by keyboard. Page title, description and preview image set.
**Done when:** you have used the whole site on a real phone, and Lighthouse accessibility is 95 or higher.
