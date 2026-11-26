
import { cacheLife } from "next/cache";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");

  return new Date().getFullYear();
}

export default async function Footer() {
  const currentYear = await getCurrentYear();

  return (
    <footer className="border-t border-white/10 px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">

        <p className="text-sm text-gray-400">
          © {currentYear} NEXUS. All rights reserved.
        </p>

        <p className="text-sm text-gray-400">
          Built with curiosity and a passion for technology.
        </p>

      </div>
    </footer>
  );
}
