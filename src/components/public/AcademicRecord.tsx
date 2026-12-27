"use client";

import { useState } from "react";
import { m } from "motion/react";
import { semesters as fallbackSemesters } from "@/data/academic";
import type { Semester } from "@/data/academic";
import Reveal from "@/components/motion/Reveal";

const PLOT = 220; // height in px of a 4.00 GPA
const DEPTH = 14; // depth of the 3D bars
const px = (gpa: number | null) => ((gpa ?? 0) / 4) * PLOT;

function gradeStyle(grade: string) {
  const normalized = grade.trim().toUpperCase();
  if (normalized.startsWith("A")) return "bg-[var(--success-soft)] text-[var(--success)]";
  if (normalized.startsWith("B")) return "bg-[var(--accent-soft)] text-[var(--accent-primary)]";
  if (normalized.startsWith("C")) return "bg-[var(--warning-soft)] text-[var(--warning)]";
  return "bg-[var(--bg-surface)] text-[var(--text-muted)]";
}

export default function AcademicRecord({ semesters: propSemesters }: { semesters?: Semester[] }) {
  const semesters = propSemesters && propSemesters.length ? propSemesters : fallbackSemesters;
  const completed = semesters.filter((s) => s.status === "completed");
  const latest = completed[completed.length - 1] ?? semesters[0];
  const best =
    completed.length > 0
      ? completed.reduce((a, b) => ((b.gpa ?? 0) > (a.gpa ?? 0) ? b : a))
      : latest;
  const courseCount = completed.reduce((total, s) => total + s.courses.length, 0);
  const [selected, setSelected] = useState(latest?.name ?? "");
  const active = semesters.find((s) => s.name === selected) ?? latest;

  const stats = [
    {
      label: "Current CGPA",
      value: latest?.cumulativeGpa != null ? latest.cumulativeGpa.toFixed(2) : "—",
      note: "out of 4.00",
    },
    {
      label: "Best semester GPA",
      value: best?.gpa != null ? best.gpa.toFixed(2) : "—",
      note: best?.name ?? "",
    },
    {
      label: "Courses completed",
      value: courseCount,
      note: `${completed.length} semesters`,
    },
  ];

  const svgWidth = semesters.length * 100;
  const line = completed
    .map((s, i) => `${(i + 0.5) * 100},${PLOT - px(s.cumulativeGpa)}`)
    .join(" ");

  return (
    <section id="academic-record" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="site-accent mb-3 text-sm font-semibold">ACADEMIC PERFORMANCE</p>
          <h2 className="text-3xl font-bold md:text-4xl">My Semester Record</h2>
          <p className="site-muted mt-4 max-w-2xl">Tap a bar to explore that semester.</p>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {stats.map((stat, i) => (
            <m.div
              key={stat.label}
              className="site-card rounded-2xl p-5"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <p className="site-muted text-sm">{stat.label}</p>
              <p className="mt-1 bg-gradient-to-r from-[var(--accent-fill)] to-[var(--accent-secondary)] bg-clip-text text-4xl font-bold text-transparent">
                {stat.value}
              </p>
              <p className="site-muted mt-1 text-xs">{stat.note}</p>
            </m.div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-white sm:p-8">
          <p className="mb-10 flex flex-wrap gap-5 text-xs text-white/70">
            <span>▮ Semester GPA</span>
            <span className="text-amber-300">● Cumulative GPA</span>
          </p>

          <div className="relative" style={{ height: PLOT }}>
            {[1, 2, 3, 4].map((g) => (
              <div key={g} className="absolute inset-x-0 border-t border-white/10" style={{ bottom: px(g) }}>
                <span className="absolute -top-4 left-0 text-[10px] text-white/40">{g}.0</span>
              </div>
            ))}

            <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${semesters.length}, 1fr)` }}>
              {semesters.map((s, i) => {
                const on = s.name === active?.name;
                const done = s.status === "completed";
                const height = done ? px(s.gpa) : PLOT * 0.5;
                return (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => setSelected(s.name)}
                    aria-pressed={on}
                    aria-label={done ? `${s.name}, GPA ${s.gpa?.toFixed(2)}` : `${s.name}, in progress`}
                    className="group relative flex h-full items-end justify-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <m.span
                      className={`relative block w-1/2 max-w-14 origin-bottom transition-[filter] group-hover:brightness-125 ${on ? "brightness-125" : "brightness-75"}`}
                      style={{ height }}
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{ type: "spring", stiffness: 90, damping: 14, delay: i * 0.12 }}
                    >
                      {done ? (
                        <>
                          <span className="absolute inset-0 bg-gradient-to-t from-blue-700 to-cyan-400 shadow-[0_0_28px_rgba(56,189,248,0.45)]" />
                          <span
                            className="absolute left-0 w-full origin-bottom skew-x-[-45deg] bg-cyan-200"
                            style={{ bottom: "100%", height: DEPTH / 2, marginLeft: DEPTH / 4 }}
                          />
                          <span
                            className="absolute top-0 h-full origin-left skew-y-[-45deg] bg-blue-900"
                            style={{ left: "100%", width: DEPTH / 2, marginTop: -DEPTH / 4 }}
                          />
                        </>
                      ) : (
                        <span className="absolute inset-0 animate-pulse rounded-t border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)] motion-reduce:animate-none" />
                      )}
                      <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs font-bold sm:text-sm">
                        {done ? s.gpa?.toFixed(2) : "…"}
                      </span>
                    </m.span>
                  </button>
                );
              })}
            </div>

            <svg
              viewBox={`0 0 ${svgWidth} ${PLOT}`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <polyline points={line} fill="none" stroke="var(--warning)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            {completed.map((s, i) => (
              <span
                key={s.name}
                className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full bg-amber-300 shadow-[0_0_12px_var(--warning)]"
                style={{ left: `${((i + 0.5) / semesters.length) * 100}%`, bottom: px(s.cumulativeGpa) }}
              />
            ))}
          </div>

          <div className="mt-4 grid text-center" style={{ gridTemplateColumns: `repeat(${semesters.length}, 1fr)` }}>
            {semesters.map((s) => (
              <div key={s.name} className={s.name === active?.name ? "text-white" : "text-white/60"}>
                <p className="text-[11px] font-semibold sm:text-sm">{s.name}</p>
                <p className="text-[10px] text-amber-300/80 sm:text-xs">
                  {s.cumulativeGpa == null ? "In progress" : `CGPA ${s.cumulativeGpa.toFixed(2)}`}
                </p>
              </div>
            ))}
          </div>
        </div>

        {active && (
          <m.div
            key={active.name}
            className="site-card mt-6 rounded-2xl p-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xl font-bold" aria-live="polite">
                {active.name}
                {active.status !== "completed" && <span className="site-muted text-sm"> · results awaited</span>}
              </h3>
              <span className="site-muted text-xs">
                {active.courses.length} {active.courses.length === 1 ? "course" : "courses"}
              </span>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {active.courses.map((course) => {
                const hasGrade = Boolean(course.grade && course.grade.trim() && course.grade.trim() !== "—");
                return (
                  <li
                    key={course.name}
                    className="site-border flex items-center justify-between gap-3 rounded-xl border p-4 text-sm"
                  >
                    <span>{course.name}</span>
                    {hasGrade ? (
                      <span className={`shrink-0 rounded-lg px-3 py-1 font-bold ${gradeStyle(course.grade!)}`}>
                        {course.grade}
                      </span>
                    ) : (
                      <span className="site-muted shrink-0 rounded-lg bg-[var(--bg-elevated)] px-3 py-1 text-xs font-medium">
                        In progress
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </m.div>
        )}
      </div>
    </section>
  );
}