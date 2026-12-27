# Lessons from building one

## Order of work
- Design the data before the pages. Most rework came from skipping this.
- Put it online early, while it is still small. Hosting problems are easier to find then.
- Enter your real content as soon as editing works. It shows missing fields better than any sample data.
- Write down each decision in a few lines: what, why, and what it costs you. It makes the course report much easier.

## Admin panel
- One primary button per area. Red only for destructive actions.
- A disabled button should say why.
- Upload a file or create a skill from inside the form that needs it. Leaving a half-filled form is painful.
- Say clearly whether an edit is saved, and whether it is public yet.

## Accessibility
- Text contrast 4.5:1, input borders 3:1. Light gold or grey on white often fails.
- Touch targets around 44 px on phones, never under 24 px.
- Inputs at 16 px or larger, or iPhones zoom in when you tap them.
- One `h1` per page, labels on every field, visible keyboard focus.
- Animations are short and switched off for people who prefer reduced motion.

## Speed
- Images are usually the biggest problem. One large PNG photo went from about 800 KB to 73 KB as WebP with no visible loss.
- Set width and height on images so the page does not jump.
- Load heavy parts (PDF viewer, chat, charts) only when they are used.
- Test on a phone profile. Desktop scores hide problems.

## Search and sharing
- Title, description and preview image must be in the HTML the server sends. Many link previews do not run JavaScript.
- Block the admin and private links from search engines.
- Add a sitemap, `Person` structured data, and your domain in Google Search Console.

## Email
- Send from your own domain with SPF, DKIM and DMARC set up, or your messages land in junk.
- Put the visitor's address in Reply-To, never in From.

## Before you go live
- Try everything signed out, in a private window, on a real phone.
- Delete test posts, test messages and "aaa" entries.
- Set a billing alert if any service can charge you.
- Take a backup and restore it once. An untested backup is a guess.
