import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import HoverLift from "@/components/motion/HoverLift";

const skills = [
  {
    category: "Programming",
    items: ["Python", "JavaScript", "TypeScript"],
  },
  {
    category: "AI & Machine Learning",
    items: ["Machine Learning", "Data Analysis"],
  },
  {
    category: "Web Development",
    items: ["HTML", "CSS", "React", "Next.js"],
  },
  {
    category: "Database",
    items: ["PostgreSQL", "Supabase"],
  },
  {
    category: "Development Tools",
    items: ["Git", "GitHub", "VS Code"],
  },
];

export default function Expertise() {
  return (
    <section id="expertise" className="px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="site-accent mb-3 text-sm font-semibold">
            MY EXPERTISE
          </p>

          <h2 className="text-3xl font-bold">
            Technologies &amp; Areas of Interest
          </h2>
        </Reveal>

        <Stagger className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill) => (
            <StaggerItem key={skill.category} className="h-full">
              <HoverLift className="h-full">
                <div className="site-card flex h-full flex-col rounded-xl p-6 transition-colors hover:border-blue-500/40">
                  <h3 className="mb-4 text-xl font-semibold">
                    {skill.category}
                  </h3>

                  <ul className="flex flex-wrap gap-2" aria-label={`${skill.category} technologies`}>
                    {skill.items.map((item) => (
                      <li
                        key={item}
                        className="site-tag rounded-full px-3 py-2 text-sm"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}