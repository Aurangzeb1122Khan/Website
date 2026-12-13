"use client";

import Reveal from "@/components/motion/Reveal";
import { m } from "motion/react";

export default function About() {
  return (
    <section id="about" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="site-accent mb-3 text-sm font-semibold">
            ABOUT ME
          </p>

          <m.h2
            className="text-3xl font-bold md:text-4xl"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
          >
            Learning Today. Building for Tomorrow.
          </m.h2>

          {/* TODO(me): write 2-3 sentences in first person about why I study AI */}
          <m.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7, delay: 0.1 }}
            className="site-muted mt-6 max-w-3xl leading-8"
          >
            I study Artificial Intelligence with a focus on
            understanding how the mathematics behind intelligent
            systems connects with solid software engineering.

            I am currently studying Machine Learning, Operating
            Systems, Theory of Automata, and Web Engineering,
            alongside Management and Marketing.

            I am looking for internships and small projects where
            I can apply what I have studied, solve practical
            problems, and learn from experienced developers.
          </m.p>

          {/* TODO(me): add a real photo or screenshot */}
        </Reveal>
      </div>
    </section>
  );
}