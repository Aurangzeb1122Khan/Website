# Data model

`schema-example.prisma` shows one way to store all this. Keep your own schema if it works, and borrow only what is missing. Add fields with small migrations.

## One table or one per section?
The example keeps all list sections in `CvItem`, with the fields that differ in a JSON `body`. States, ordering, skill links, private links and releases are then written once instead of six times. The price is that the database cannot check what is inside `body`, so a Zod schema per section has to.

If you already have separate `Experience`, `Project` and similar tables, stay with them. Give each the same `status`, `position` and `version` columns and share the logic in code.

## Fields that are easy to forget
| Section | Fields |
|---|---|
| Experience | organization link, employment type, work mode, start and end month, highlights, "counts toward years of experience" |
| Projects | context (personal, course, work), ongoing, cover image, demo and code links, featured |
| Education | grade label, grade and scale, subject grades, coursework, expected end date |
| Certifications | issuer, issued and expiry month, credential link, badge, certificate file, short note |
| Skills | category, level, other names |
| Beyond work | icon, subtitle, links |

Store CV dates as year and month (`2026-03`). A full date invites time zone bugs and nobody wants a day on a CV. An empty end date means "present".

## One builder for public data
```ts
// The only place that decides what the public can see.
export async function getPublicCv() {
  const items = await prisma.cvItem.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ section: "asc" }, { position: "asc" }],
    include: { skills: { where: { skill: { status: "PUBLISHED" } }, include: { skill: true } } },
  });
  // Map to a public type here. Leave out status, version and admin-only fields.
  return toPublicCv(items);
}
```
Page, PDF, export and AI chat call this. Private links use a sibling that takes the link's selection. If you add releases later, only the inside of this function changes: it returns the live release's JSON.

## Patterns
**Two tabs overwriting each other.** Send the version you loaded, and save only if it still matches.
```ts
const { count } = await prisma.cvItem.updateMany({
  where: { id, version },
  data: { title, body, version: { increment: 1 } },
});
if (count === 0) throw new ConflictError("This item changed in another tab. Reload and try again.");
```

**Reorder.** Check that the ids are exactly the section's items, then write them all together.
```ts
await prisma.$transaction(
  ids.map((id, position) => prisma.cvItem.update({ where: { id }, data: { position } })),
);
```

**Rate limit.** Count the hit, then compare.
```ts
const { count } = await prisma.rateLimit.upsert({
  where: { key_windowStart: { key, windowStart } },
  create: { key, windowStart, count: 1 },
  update: { count: { increment: 1 } },
});
if (count > limit) throw new RateLimitError();
```
Clear old rows now and then with a scheduled job.

**Count a visitor once a day.** Insert into `DailySeen` with `createMany` and `skipDuplicates: true`. If the returned count is 1, the visitor is new today, so add one to the daily total.
