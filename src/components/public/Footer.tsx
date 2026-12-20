const COPYRIGHT_YEAR = "2026";

export default function Footer() {
  return (
    <footer className="site-border border-t px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 md:flex-row">
        <p className="site-muted text-sm">
          &copy; {COPYRIGHT_YEAR} Aurang Zeb. All rights reserved.
        </p>

        <p className="site-muted text-sm">
          Built with curiosity and a passion for technology.
        </p>
      </div>
    </footer>
  );
}