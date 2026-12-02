
import type { ReactNode } from "react";

type SectionProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
};

export default function Section({
  id,
  eyebrow,
  title,
  description,
  children,
}: SectionProps) {
  return (
    <section id={id} className="nexus-section">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">

        {eyebrow && (
          <p className="site-accent mb-3 text-sm font-semibold uppercase tracking-wider">
            {eyebrow}
          </p>
        )}

        <h2 className="nexus-heading text-3xl md:text-4xl">
          {title}
        </h2>

        {description && (
          <p className="nexus-description mt-4">
            {description}
          </p>
        )}

        <div className="mt-8">
          {children}
        </div>

      </div>
    </section>
  );
}
