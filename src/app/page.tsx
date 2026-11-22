"use client";
const skills = [
  {
    category: "Programming",
    items: ["Python", "JavaScript", "TypeScript"],
  },
  {
    category: "AI & Machine Learning",
    items: ["Machine Learning", "Data Analysis", "AI Fundamentals"],
  },
  {
    category: "Web Development",
    items: ["React", "Next.js", "HTML & CSS"],
  },
  {
    category: "Tools & Platforms",
    items: ["Git", "GitHub", "VS Code"],
  },
];

const projects = [
  {
    number: "01",
    category: "Artificial Intelligence",
    title: "Intelligent Prediction Systems",
    description:
      "Exploring machine learning techniques to transform structured data into meaningful predictions and insights.",
    status: "Area of exploration",
  },
  {
    number: "02",
    category: "Web Development",
    title: "Modern Web Applications",
    description:
      "Building responsive and maintainable web experiences with modern frontend technologies.",
    status: "Area of development",
  },
  {
    number: "03",
    category: "Software Engineering",
    title: "Digital Solutions",
    description:
      "Exploring software architecture, application design, and practical approaches to solving technical problems.",
    status: "Area of exploration",
  },
];

const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Expertise", href: "#expertise" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#080D18] text-white">

      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080D18]/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <a href="#home" className="text-2xl font-bold tracking-tight">
            NEXUS<span className="text-blue-500">.</span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-sm text-slate-400 transition hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>

          <a
            href="#contact"
            className="rounded-full border border-blue-500/50 px-5 py-2.5 text-sm transition hover:bg-blue-600"
          >
            Let&apos;s Connect
          </a>

        </nav>
      </header>

      {/* HERO SECTION */}
      <section
        id="home"
        className="mx-auto flex min-h-[80vh] max-w-7xl flex-col justify-center px-6 py-24"
      >
        <p className="mb-6 text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">
          Artificial Intelligence · Software Engineering
        </p>

        <h1 className="max-w-4xl text-5xl font-bold leading-tight tracking-tight md:text-7xl">
          Engineering Intelligent Solutions.
          <span className="block text-blue-500">
            Building Digital Experiences.
          </span>
        </h1>

        <p className="mt-8 max-w-2xl text-lg leading-8 text-slate-400">
          I am an aspiring AI and software developer passionate
          about building intelligent applications, developing
          modern web experiences, and solving real-world
          problems through technology.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="#projects"
            className="rounded-lg bg-blue-600 px-7 py-3.5 font-semibold transition hover:bg-blue-500"
          >
            Explore My Work
          </a>

          <a
            href="#contact"
            className="rounded-lg border border-white/20 px-7 py-3.5 font-semibold transition hover:bg-white/10"
          >
            Let&apos;s Connect
          </a>
        </div>

        <p className="mt-16 text-sm text-slate-500">
          Focused on learning. Driven by innovation.
        </p>
      </section>

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="border-t border-white/10 bg-[#0C1322] px-6 py-24"
      >
        <div className="mx-auto max-w-7xl">

          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-400">
            About Me
          </p>

          <h2 className="max-w-3xl text-4xl font-bold md:text-5xl">
            Beyond Code. Driven by Curiosity.
          </h2>

          <p className="mt-8 max-w-3xl text-lg leading-9 text-slate-400">
            I am an Artificial Intelligence student with a
            strong interest in software development, machine
            learning, and emerging technologies.

            I enjoy exploring how technology works,
            understanding complex problems, and turning
            ideas into functional solutions.

            My approach to development focuses on continuous
            improvement, practical experimentation, and
            writing maintainable code.
          </p>

        </div>
      </section>

      {/* EXPERTISE SECTION */}
      <section
        id="expertise"
        className="mx-auto max-w-7xl px-6 py-24"
      >
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-400">
          Technical Capabilities
        </p>

        <h2 className="text-4xl font-bold">
          Technologies & Areas of Interest
        </h2>

        <p className="mt-5 max-w-2xl text-slate-400">
          The tools, technologies, and technical domains
          I am exploring to build practical digital solutions.
        </p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">

          {skills.map((skill) => (
            <div
              key={skill.category}
              className="rounded-2xl border border-white/10 bg-[#0C1322] p-7 transition hover:border-blue-500/50"
            >
              <h3 className="mb-6 text-xl font-semibold">
                {skill.category}
              </h3>

              <div className="flex flex-wrap gap-3">
                {skill.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* PROJECTS SECTION */}
      <section
        id="projects"
        className="border-t border-white/10 bg-[#0C1322] px-6 py-24"
      >
        <div className="mx-auto max-w-7xl">

          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-400">
            Selected Work
          </p>

          <h2 className="text-4xl font-bold">
            Exploring Ideas. Creating Solutions.
          </h2>

          <p className="mt-5 max-w-2xl text-slate-400">
            A growing collection of technical explorations,
            development work, and practical projects.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-3">

            {projects.map((project) => (
              <article
                key={project.number}
                className="rounded-2xl border border-white/10 bg-[#080D18] p-7 transition hover:-translate-y-1 hover:border-blue-500/50"
              >
                <p className="text-sm text-blue-400">
                  {project.number} / {project.category}
                </p>

                <h3 className="mt-8 text-2xl font-bold">
                  {project.title}
                </h3>

                <p className="mt-5 leading-7 text-slate-400">
                  {project.description}
                </p>

                <p className="mt-8 text-xs text-slate-500">
                  {project.status}
                </p>
              </article>
            ))}

          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section
        id="contact"
        className="mx-auto max-w-7xl px-6 py-28 text-center"
      >
        <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-blue-400">
          Get In Touch
        </p>

        <h2 className="mx-auto max-w-3xl text-4xl font-bold md:text-6xl">
            Let&apos;s Build Something Meaningful.
        </h2>

        <p className="mx-auto mt-7 max-w-xl leading-8 text-slate-400">
          Have an idea, a project, or an opportunity to
          collaborate? I would be glad to connect and
          explore how we can create something valuable together.
        </p>

        <a
          href="mailto:YOUR_EMAIL@example.com"
          className="mt-9 inline-block rounded-lg bg-blue-600 px-8 py-4 font-semibold transition hover:bg-blue-500"
        >
          Contact Me
        </a>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">
        <p className="text-sm text-gray-400">
           © 2026 NEXUS. All rights reserved.
        </p>

        <p className="text-sm text-gray-400">
          Built with curiosity and a passion for technology.
        </p>
      </div>
</footer>

    </main>
  );
}
