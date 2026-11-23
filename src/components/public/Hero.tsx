
export default function Hero() {
  return (
    <section
      id="home"
      className="flex min-h-[80vh] items-center px-6 py-24"
    >
      <div className="mx-auto w-full max-w-6xl">

        <p className="mb-4 font-medium text-blue-400">
          Welcome to NEXUS
        </p>

        <h1 className="max-w-4xl text-4xl font-bold leading-tight text-white md:text-6xl">
          Engineering Intelligent Solutions.
          Building Digital Experiences.
        </h1>

        <p className="mt-6 max-w-2xl leading-8 text-gray-400">
          I am an aspiring AI and software developer passionate
          about building intelligent applications, developing
          modern web experiences, and solving real-world problems
          through technology.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href="#projects"
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
          >
            Explore My Work
          </a>

          <a
            href="#contact"
            className="rounded-lg border border-white/20 px-6 py-3 font-medium text-white hover:bg-white/10"
          >
            Let@apos s Connect
          </a>
        </div>

      </div>
    </section>
  );
}
