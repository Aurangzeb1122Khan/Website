"use client";

import { useMemo, useState } from "react";
import { coursework as fallbackCoursework } from "@/data/academic";
import type { Course } from "@/data/academic";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import HoverLift from "@/components/motion/HoverLift";

const PREFERRED_CATEGORIES = [
  "AI & Data",
  "Mathematics",
  "Systems",
  "Software",
  "Theory",
];

export default function Coursework({ coursework: propCoursework }: { coursework?: Course[] }) {
  const coursework = propCoursework && propCoursework.length ? propCoursework : fallbackCoursework;
  const [selected, setSelected] = useState("All");

  const categoryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const course of coursework) {
      if (!course.category) continue;
      counts.set(course.category, (counts.get(course.category) ?? 0) + 1);
    }
    const ordered = [
      ...PREFERRED_CATEGORIES.filter((cat) => counts.has(cat)),
      ...Array.from(counts.keys()).filter((cat) => !PREFERRED_CATEGORIES.includes(cat)),
    ];
    return [
      { label: "All", count: coursework.length },
      ...ordered.map((label) => ({ label, count: counts.get(label) ?? 0 })),
    ];
  }, [coursework]);

  const filteredCourses = useMemo(() => {
    if (selected === "All") return coursework;
    return coursework.filter((course) => course.category === selected);
  }, [selected, coursework]);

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
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter coursework by category">
            {categoryOptions.map(({ label, count }) => {
              const active = selected === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSelected(label)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 ${
                    active
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "site-card hover:border-blue-500"
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-gray-200/80 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <Stagger key={selected} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <StaggerItem key={course.name} className="h-full">
              <HoverLift className="h-full">
                <div className="site-card flex h-full items-center justify-between gap-3 rounded-xl p-5 transition-colors hover:border-blue-500">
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
          <p className="site-muted mt-5 text-sm" aria-live="polite">
            Showing {filteredCourses.length}{" "}
            {filteredCourses.length === 1 ? "course" : "courses"}
            {selected !== "All" ? ` in ${selected}` : ""}.
          </p>
        </Reveal>
      </div>
    </section>
  );
}