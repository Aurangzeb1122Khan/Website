
const projects = [
  {
    title: "AI & Machine Learning",
    description:
      "Exploring intelligent systems, predictive models, and practical machine learning applications.",
    status: "Area of development",
  },
  {
    title: "Modern Web Applications",
    description:
      "Developing responsive and maintainable web experiences using modern web technologies.",
    status: "Area of development",
  },
  {
    title: "Data-Driven Solutions",
    description:
      "Exploring data analysis, visualization, and techniques for extracting useful insights.",
    status: "Area of exploration",
  },
];

export default function Projects() {
  return (
    <section id="projects" className="px-6 py-24">
      <div className="mx-auto max-w-6xl">

        <p className="mb-3 text-sm font-semibold text-blue-400">
          MY WORK
        </p>

        <h2 className="text-3xl font-bold text-white">
          Selected Projects
        </h2>

        <p className="mt-4 max-w-2xl text-gray-400">
          A collection of areas demonstrating my technical
          interests, learning journey, and exploration of
          emerging technologies.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {projects.map((project) => (
            <article
              key={project.title}
              className="rounded-xl border border-white/10 bg-white/5 p-6"
            >
              <h3 className="text-xl font-semibold text-white">
                {project.title}
              </h3>

              <p className="mt-4 leading-7 text-gray-400">
                {project.description}
              </p>

              <p className="mt-6 text-sm text-blue-400">
                {project.status}
              </p>
            </article>
          ))}

        </div>
      </div>
    </section>
  );
}
