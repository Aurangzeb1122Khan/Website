"use client";

import Image from "next/image";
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
            initial={{ y: 12 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
          >
            Learning Today. Building for Tomorrow.
          </m.h2>

          <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <m.div
              initial={{ y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7, delay: 0.08 }}
              className="space-y-4 lg:col-span-7"
            >
              <p className="site-muted max-w-3xl leading-8">
                I study Artificial Intelligence at Sir Syed CASE Institute of Technology in
                Islamabad because I want to understand how mathematical models and core
                computer science turn raw data into reliable software.
              </p>

              <p className="site-muted max-w-3xl leading-8">
                Alongside fifth-semester coursework in Machine Learning, Operating Systems,
                Theory of Automata, Web Engineering, Management, and Marketing, I like
                testing ideas in code—from data pipelines and search/automata implementations
                to full-stack web apps.
              </p>

              <p className="site-muted max-w-3xl leading-8">
                I am actively looking for Summer 2027 internships in AI/ML Engineering,
                Software Development, or Data Science where I can contribute to real
                codebases, solve practical problems, and learn from experienced engineers.
              </p>
            </m.div>

            <m.div
              initial={{ y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7, delay: 0.14 }}
              className="lg:col-span-5"
            >
              <div className="group site-card relative aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl border">
                <Image
                  src="/images/aurangzeb.jpeg"
                  alt="Aurang Zeb portrait"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 384px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </m.div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}