
"use client";

import { useState } from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";

const navigation = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Expertise", href: "#expertise" },
  { name: "Academics", href: "#academic-record" },
  { name: "Coursework", href: "#coursework" },
  { name: "Education", href: "#education" },
  { name: "Projects", href: "#projects" },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="site-header sticky top-0 z-50 border-b backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        {/* NEXUS Logo */}
        <a
          href="#home"
          className="text-2xl font-bold"
          onClick={() => setIsOpen(false)}
        >
          NEXUS<span className="site-accent">.</span>
        </a>

        {/* Desktop Navigation */}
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

        {/* Right-side Controls */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="rounded-lg border site-border px-3 py-2 text-sm transition hover:opacity-70 lg:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {isOpen ? "✕ Close" : "☰ Menu"}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div
            id="mobile-navigation"
            className="site-card w-full rounded-xl p-3 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {navigation.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="site-muted rounded-lg px-4 py-3 text-sm transition hover:opacity-70"
                >
                  {item.name}
                </a>
              ))}
            </div>
          </div>
        )}

      </nav>
    </header>
  );
}
