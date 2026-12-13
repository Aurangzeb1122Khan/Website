import { education } from "@/data/academic";
import Reveal from "@/components/motion/Reveal";

export default function Education() {
  return (
    <section id="education" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="site-accent mb-3 text-sm font-semibold">
            EDUCATION
          </p>

          <h2 className="text-3xl font-bold">
            Academic Background
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-10 space-y-5">

            {education.map((item) => (
              <article
                key={item.qualification}
                className="site-card rounded-xl p-6 hover:transition-colors hover:border-blue-500"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">

                  <div>
                    <h3 className="text-lg font-bold">
                      {item.qualification}
                    </h3>

                    <p className="site-muted mt-2">
                      {item.institution}
                    </p>

                    <p className="site-muted mt-2 text-sm">
                      {item.period}
                    </p>
                  </div>

                  <span className="site-tag rounded-lg px-3 py-2 text-sm font-semibold">
                    {item.result}
                  </span>

                </div>
              </article>
            ))}

          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <div className="hidden">
            {/* TODO(me): add a real photo or screenshot */}
          </div>
        </Reveal>
      </div>
    </section>
  );
}