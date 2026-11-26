type ProjectCardProps = {
  title: string;
  description: string;
  category: string;
  technologies: string[];
};

export default function ProjectCard({
  title,
  description,
  category,
  technologies,
}: ProjectCardProps) {
  return (
    <article className="rounded-xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50">

      <p className="mb-3 text-sm font-medium text-blue-400">
        {category}
      </p>

      <h3 className="text-xl font-bold text-white">
        {title}
      </h3>

      <p className="mt-4 leading-7 text-gray-400">
        {description}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {technologies.map((technology) => (
          <span
            key={technology}
            className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300"
          >
            {technology}
          </span>
        ))}
      </div>

    </article>
  );
}