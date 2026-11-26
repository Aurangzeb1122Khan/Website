import ProjectCard from "@/components/ui/ProjectCard";
import SectionHeading from "@/components/ui/SectionHeading";

const projects = [
  {
    title: "AI & Machine Learning",
    description:
      "Exploring predictive models, intelligent systems, and practical machine learning applications.",
    category: "Artificial Intelligence",
    technologies: ["Python", "Machine Learning", "Pandas"],
  },
  {
    title: "Modern Web Applications",
    description:
      "Learning to develop responsive and maintainable web applications.",
    category: "Web Development",
    technologies: ["React", "Next.js", "TypeScript"],
  },
  {
    title: "Data-Driven Solutions",
    description:
      "Exploring data analysis and techniques for extracting useful insights.",
    category: "Data Science",
    technologies: ["Python", "Pandas", "Data Analysis"],
  },
];

export default function Projects() {
  return (
    <section id="projects" className="px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          label="MY WORK"
          title="Selected Projects"
          description="A collection of areas demonstrating my technical interests and exploration of emerging technologies."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.title}
              title={project.title}
              description={project.description}
              category={project.category}
              technologies={project.technologies}
            />
          ))}
        </div>
      </div>
    </section>
  );
}