"use client";

import { useState } from "react";
import { semesters } from "@/data/academic";
import { m } from "motion/react";
import Reveal from "@/components/motion/Reveal";

const completed = semesters.filter(
  (semester) => semester.status === "completed"
);

// Chart geometry (px). Bars and line use the same numbers so they always line up.
const CHART_HEIGHT = 192;
const PLOT_HEIGHT = 140;
const BASELINE = 22;
const COLUMN_WIDTH = 150;
const DOT_SIZE = 10;

function plotHeight(gpa: number | null) {
  return ((gpa ?? 0) / 4) * PLOT_HEIGHT;
}

export default function AcademicRecord() {
  const [selected, setSelected] = useState("Fall 2024");

  const activeSemester = semesters.find(
    (semester) => semester.name === selected
  )!;

  const count = completed.length;
  const columns = { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` };

  // Line points in a viewBox that is COLUMN_WIDTH wide per completed semester.
  const points = completed
    .map((semester, index) => {
      const x = COLUMN_WIDTH / 2 + index * COLUMN_WIDTH;
      const y = CHART_HEIGHT - BASELINE - plotHeight(semester.cumulativeGpa);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <section id="academic-record" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="site-accent mb-3 text-sm font-semibold">
            ACADEMIC PERFORMANCE
          </p>

          <h2 className="text-3xl font-bold md:text-4xl">
            My Semester Record
          </h2>

          <p className="site-muted mt-4 max-w-2xl">
            Bars show each semester&apos;s GPA. The line shows
            cumulative GPA. Select a semester to see its courses.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="site-card mt-10 rounded-2xl p-6">

            <div className="mb-6 flex flex-wrap gap-5 text-sm">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm academic-bar" />
                Semester GPA
              </span>

              <span className="flex items-center gap-2">
                <span className="h-1 w-5 rounded academic-bar" />
                Cumulative GPA
              </span>
            </div>

            <div
              role="img"
              aria-label="Chart of semester GPA as bars and cumulative GPA as a line. The exact values are listed under the chart."
              className="relative"
              style={{ height: CHART_HEIGHT }}
            >

              <div
                className="absolute inset-x-0 grid items-end"
                style={{ ...columns, bottom: BASELINE, height: PLOT_HEIGHT }}
              >
                {completed.map((semester) => (
                  <div
                    key={semester.name}
                    className="flex h-full items-end justify-center"
                  >
                    <div
                      className="academic-bar w-10 rounded-t-lg"
                      style={{ height: plotHeight(semester.gpa) }}
                    />
                  </div>
                ))}
              </div>

              <svg
                viewBox={`0 0 ${count * COLUMN_WIDTH} ${CHART_HEIGHT}`}
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <polyline
                  points={points}
                  fill="none"
                  className="academic-line"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {/* Dots are HTML (not SVG) so they stay perfectly round on any screen width. */}
              {completed.map((semester, index) => (
                <span
                  key={semester.name}
                  className="academic-bar pointer-events-none absolute rounded-full"
                  style={{
                    width: DOT_SIZE,
                    height: DOT_SIZE,
                    left: `calc(${((index + 0.5) / count) * 100}% - ${DOT_SIZE / 2}px)`,
                    bottom:
                      BASELINE + plotHeight(semester.cumulativeGpa) - DOT_SIZE / 2,
                  }}
                />
              ))}
            </div>

            <div className="grid gap-2 text-center" style={columns}>
              {completed.map((semester) => (
                <div key={semester.name}>
                  <p className="text-xs font-medium">
                    {semester.name}
                  </p>
                  <p className="site-muted mt-1 text-xs">
                    {semester.gpa?.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <div className="mt-10">

            <h3 className="mb-4 text-xl font-bold">
              Select a semester
            </h3>

            <div className="flex flex-wrap gap-3">
              {semesters.map((semester) => (
                <button
                  key={semester.name}
                  type="button"
                  onClick={() => setSelected(semester.name)}
                  aria-pressed={selected === semester.name}
                  className={`rounded-lg border px-4 py-3 text-sm transition ${
                    selected === semester.name
                      ? "border-blue-500 bg-blue-600 text-white"
                      : "site-card hover:border-blue-500"
                  }`}
                >
                  {semester.name}
                </button>
              ))}
            </div>

          </div>
        </Reveal>

        <Reveal delay={0.3}>
          <div className="site-card mt-6 rounded-2xl p-6">

            <div className="flex flex-wrap items-center justify-between gap-4">

              <h3 className="text-xl font-bold">
                {activeSemester.name}
              </h3>

              {activeSemester.status === "completed" ? (
                <span className="site-tag rounded-full px-4 py-2 text-sm">
                  Semester GPA: {activeSemester.gpa?.toFixed(2)}
                </span>
              ) : (
                <span className="rounded-full bg-amber-500/10 px-4 py-2 text-sm text-amber-600">
                  Results awaited
                </span>
              )}

            </div>

            {activeSemester.cumulativeGpa !== null && (
              <m.div
                key={selected}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ type: "tween", duration: 0.3 }}
              >
                <p className="site-muted mt-2 text-sm">
                  Cumulative GPA: {activeSemester.cumulativeGpa.toFixed(2)}
                </p>
              </m.div>
            )}

            <div className="mt-6 overflow-x-auto">

              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="site-border border-b">
                    <th className="py-3 pr-4">Course</th>
                    <th className="py-3 text-right">Grade</th>
                  </tr>
                </thead>

                <tbody>
                  {activeSemester.courses.map((course) => (
                    <tr
                      key={course.name}
                      className="site-border border-b last:border-0"
                    >
                      <td className="py-4 pr-4">
                        {course.name}
                      </td>

                      <td className="py-4 text-right font-semibold">
                        {course.grade}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

            </div>

          </div>
        </Reveal>
      </div>
    </section>
  );
}