
"use client";

import { useState } from "react";
import { semesters } from "@/data/academic";

const completed = semesters.filter(
  (semester) => semester.status === "completed"
);

export default function AcademicRecord() {
  const [selected, setSelected] = useState("Fall 2024");

  const activeSemester = semesters.find(
    (semester) => semester.name === selected
  )!;

  const points = completed
    .map((semester, index) => {
      const x = 75 + index * 150;
      const y = 170 - ((semester.cumulativeGpa ?? 0) / 4) * 140;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <section id="academic-record" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">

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

          <div className="relative h-48">

            <div className="absolute inset-x-0 bottom-[22px] grid h-[140px] grid-cols-4 items-end">

              {completed.map((semester) => (
                <div
                  key={semester.name}
                  className="flex h-full items-end justify-center"
                >
                  <div
                    className="academic-bar w-10 rounded-t-lg"
                    style={{
                      height: `${((semester.gpa ?? 0) / 4) * 140}px`,
                    }}
                  />
                </div>
              ))}

            </div>

            <svg
              viewBox="0 0 600 192"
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
              />

              {completed.map((semester, index) => {
                const x = 75 + index * 150;
                const y =
                  170 - ((semester.cumulativeGpa ?? 0) / 4) * 140;

                return (
                  <circle
                    key={semester.name}
                    cx={x}
                    cy={y}
                    r="5"
                    fill="var(--accent)"
                  />
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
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
            <p className="site-muted mt-2 text-sm">
              Cumulative GPA: {activeSemester.cumulativeGpa.toFixed(2)}
            </p>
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

      </div>
    </section>
  );
}
