
export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
      <div className="text-center max-w-2xl">
        <p className="text-blue-400 font-semibold tracking-[0.3em] mb-5">
          THE FUTURE STARTS HERE
        </p>

        <h1 className="text-6xl font-bold tracking-tight mb-6">
          NEXUS<span className="text-blue-500">.</span>
        </h1>

        <p className="text-slate-300 text-lg leading-relaxed mb-8">
          An intelligent digital ecosystem for
          professional identity, collaboration,
          technology and innovation.
        </p>

        <button className="bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-xl font-semibold transition">
          Explore the Future
        </button>

        <p className="text-slate-500 text-sm mt-12">
          Built with Next.js and TypeScript
        </p>
      </div>
    </main>
  );
}
