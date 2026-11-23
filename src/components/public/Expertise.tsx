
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

        <p className="mb-3 text-sm font-semibold text-blue-400">
          MY EXPERTISE
        </p>

        <h2 className="text-3xl font-bold text-white">
          Technologies & Areas of Interest
        </h2>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {skills.map((skill) => (
            <div
              key={skill.category}
              className="rounded-xl border border-white/10 bg-white/5 p-6"
            >
              <h3 className="mb-4 text-xl font-semibold text-white">
                {skill.category}
              </h3>

              <div className="flex flex-wrap gap-2">
                {skill.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-blue-500/10 px-3 py-2 text-sm text-blue-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}
