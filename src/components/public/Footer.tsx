
export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">

        <p className="text-sm text-gray-400">
          © {new Date().getFullYear()} NEXUS.
          All rights reserved.
        </p>

        <p className="text-sm text-gray-400">
          Built with curiosity and a passion for technology.
        </p>

      </div>
    </footer>
  );
}
