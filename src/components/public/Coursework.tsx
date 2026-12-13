"use client";

import { useState } from "react";
import { coursework } from "@/data/academic";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import HoverLift from "@/components/motion/HoverLift";

const categories = [
  "All",
  "AI & Data",
  "Mathematics",
  "Systems",
  "Software",
  "Theory",
];

export default function Coursework() {
  const [selected, setSelected] = useState("All");

  const filteredCourses = coursework.filter((course) => {
    return selected === "All" || course.category === selected;
  });

  return (
    <section id="coursework" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="site-accent mb-3 text-sm font-semibold">
            UNIVERSITY LEARNING
          </p>

          <h2 className="text-3xl font-bold">
            Relevant Coursework
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelected(category)}
                aria-pressed={selected === category}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                  selected === category
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "site-card hover:border-blue-500"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </Reveal>

        <Stagger key={selected} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <StaggerItem key={course.name}>
              <HoverLift>
                <div
                  className="site-card flex h-full items-center justify-between gap-3 rounded-xl p-5 hover:border-blue-500 hover:transition-colors"
                >
                  <div>
                    <h3 className="font-medium">
                      {course.name}
                    </h3>

                    <p className="site-muted mt-1 text-xs">
                      {course.category}
                    </p>
                  </div>

                  <span className="site-tag shrink-0 rounded-lg px-3 py-2 text-xs font-semibold">
                    {course.grade}
                  </span>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.2}>
          <p className="site-muted mt-5 text-sm">
            Showing {filteredCourses.length} courses.
          </p>
        </Reveal>
      </div>
    </section>
  );
}