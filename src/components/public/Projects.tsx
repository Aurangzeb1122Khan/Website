
export default function Projects() {
  return (
    <section id="projects" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">

        <p className="site-accent mb-3 text-sm font-semibold">
          BUILDING IN PUBLIC
        </p>

        <h2 className="text-3xl font-bold">
          Projects & Practical Work
        </h2>

        <article className="site-card mt-8 max-w-2xl rounded-xl p-6">

          <span className="site-tag rounded-full px-3 py-1 text-xs font-semibold">
            In Development
          </span>

          <h3 className="mt-5 text-2xl font-bold">
            NEXUS — Personal Digital Portfolio
          </h3>

          <p className="site-muted mt-4 leading-7">
            A personal digital platform designed to present
            academic progress, technical interests, projects,
            and professional information through a modern,
            responsive web experience.
          </p>

          <p className="site-muted mt-5 text-sm">
            Technologies: React, Next.js, TypeScript, Tailwind CSS
          </p>

        </article>

      </div>
    </section>
  );
}
