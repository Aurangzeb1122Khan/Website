
export default function Hero() {
  return (
    <section id="home" className="px-6 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">

        <p className="site-accent mb-5 font-semibold">
          BS ARTIFICIAL INTELLIGENCE · CLASS OF 2028*
        </p>

        <h1 className="max-w-4xl text-5xl font-bold leading-tight md:text-7xl">
          Aurang Zeb
          <span className="site-accent">.</span>
        </h1>

        <h2 className="mt-5 max-w-3xl text-2xl font-semibold md:text-3xl">
          Aspiring AI & Software Developer
        </h2>

        <p className="site-muted mt-7 max-w-2xl text-lg leading-8">
          I am a fifth-semester Artificial Intelligence student
          at Sir Syed CASE Institute of Technology, Islamabad.
          I am building a strong foundation in programming,
          mathematics, machine learning, and software engineering.
        </p>

        <div className="mt-9 flex flex-wrap gap-4">

          <a
            href="#academic-record"
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Explore My Academics
          </a>

          <a
            href="#contact"
            className="site-card rounded-lg px-6 py-3 font-semibold"
          >
            Contact Me
          </a>

        </div>

        <p className="site-muted mt-8 text-sm">
          Open to internships, practical projects, and learning opportunities.
        </p>

      </div>
    </section>
  );
}
