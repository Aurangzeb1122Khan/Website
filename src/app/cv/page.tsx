import { getPublicCv } from "@/lib/public-cv";
import type { Metadata } from "next";
import PrintButton from "@/components/public/PrintButton";

export const metadata: Metadata = {
  title: "CV | NEXUS",
  robots: { index: true, follow: true },
};

export default async function CvPage() {
  const cv = await getPublicCv();
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">{cv.profile.name}</h1>
      <p className="text-lg text-neutral-400">{cv.profile.headline}</p>
      {cv.profile.location && <p className="text-sm text-neutral-500">{cv.profile.location}</p>}
      {cv.profile.availability && <p className="text-sm text-neutral-500">{cv.profile.availability}</p>}
      <p className="mt-4">{cv.profile.summary}</p>

      {cv.profile.social.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-3 text-sm">
          {cv.profile.social.map((s) => (
            <li key={s.href}>
              <a href={s.href} className="text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-8 text-xl font-semibold">Projects</h2>
      <ul className="mt-4 space-y-4">
        {cv.projects.map((p) => (
          <li key={p.id} className="rounded border border-neutral-800 p-4">
            <h3 className="font-semibold">{p.title}</h3>
            {p.category && <p className="text-xs text-neutral-500">{p.category}</p>}
            {p.description && <p className="mt-1 text-sm">{p.description}</p>}
            {p.tech.length > 0 && (
              <p className="mt-1 text-xs text-neutral-400">{p.tech.join(", ")}</p>
            )}
            {p.highlights && <p className="mt-1 text-sm text-neutral-300">{p.highlights}</p>}
            <div className="mt-2 flex gap-3 text-xs">
              {p.githubUrl && <a href={p.githubUrl} className="text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer">GitHub</a>}
              {p.liveUrl && <a href={p.liveUrl} className="text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer">Live</a>}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 print:hidden">
        <PrintButton />
      </div>
    </main>
  );
}