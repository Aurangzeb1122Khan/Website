import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";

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
            <StaggerItem key={skill.category} className="hover:scale-105 transition-transform duration-200">
              <div
                key={skill.category}
                className="site-card rounded-xl p-6"
              >
                <h3 className="mb-4 text-xl font-semibold">
                  {skill.category}
                </h3>

                <div className="flex flex-wrap gap-2">
                  {skill.items.map((item) => (
                    <span
                      key={item}
                      className="site-tag rounded-full px-3 py-2 text-sm"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}