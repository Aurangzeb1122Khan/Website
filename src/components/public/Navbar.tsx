
import ThemeToggle from "@/components/ui/ThemeToggle";

const navigation = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Academics", href: "#academic-record" },
  { name: "Coursework", href: "#coursework" },
  { name: "Education", href: "#education" },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  return (
    <header className="site-header sticky top-0 z-50 border-b backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        <a href="#home" className="text-2xl font-bold">
          NEXUS<span className="site-accent">.</span>
        </a>

        <div className="hidden flex-wrap items-center gap-5 lg:flex">
          {navigation.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="site-muted text-sm transition hover:opacity-70"
            >
              {item.name}
            </a>
          ))}
        </div>

        <ThemeToggle />

      </nav>
    </header>
  );
}
