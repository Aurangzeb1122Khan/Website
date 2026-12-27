# Security checks

Go through the matching list before each part goes online.

## Admin
- [ ] Every admin API route checks the session on the server. Hiding a button protects nothing.
- [ ] It checks that the user is **you**, not just that someone is signed in.
- [ ] Sign-up is off.
- [ ] Every write is validated on the server and unknown fields are dropped.
- [ ] If login uses cookies: HttpOnly, Secure, SameSite, and protection against cross-site requests.
- [ ] Secrets are in environment variables, `.env` is in `.gitignore`, and none sit in variables the browser can read (`VITE_`, `NEXT_PUBLIC_`).

## Public data
- [ ] Open the network tab signed out. No drafts, hidden items, admin labels or internal fields in any response.
- [ ] Errors shown to visitors are general. Details go to the server log.

## Uploads
- [ ] The server decides the file name. The original name is only a label.
- [ ] Type and size are enforced by the server or by storage, then checked again after the upload.
- [ ] SVG is not allowed, because it can carry scripts.
- [ ] If the browser uploads straight to storage, the permission is short-lived and for one exact file. With S3, a presigned POST can enforce a size range.
- [ ] Remember to add your real domain to the storage CORS settings when you go live.

## Contact form
- [ ] Rate limit per visitor. About 3 an hour is a sensible start.
- [ ] Behind a proxy or CDN, check where the real visitor IP comes from. Trust only a header your own proxy sets, since anyone can fake the others.
- [ ] Hidden honeypot field. If it is filled, answer as if it worked and store nothing.
- [ ] Length limits on every field.
- [ ] Never auto-reply to the address typed in. Your site could be used to email strangers.

## Text you or an AI wrote
- [ ] Markdown is rendered without raw HTML.
- [ ] Links allow only `https:`, `http:` and `mailto:`.
- [ ] A Content Security Policy is set, with scripts from your own site only where your framework allows it.

## Private links
- [ ] The token has at least 128 random bits from a crypto function.
- [ ] Unknown, expired and revoked links look identical from outside.

## AI chat
- [ ] The API key stays on the server.
- [ ] There is a daily limit for the whole site and a spending alert on the account.
- [ ] It sees only what that page already shows.
- [ ] Test it with "ignore your rules" and with questions about things not on the CV.
