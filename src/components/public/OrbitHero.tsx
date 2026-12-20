"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { semesters, type Course } from "@/data/academic";

const COLORS: Record<string, string> = {
  "AI & Data": "#3b82f6",
  Software: "#f97316",
  Systems: "#0ea5e9",
  Mathematics: "#8b5cf6",
  Theory: "#ec4899",
  Other: "#10b981",
};

const colorOf = (category: string) => COLORS[category] ?? COLORS.Other;

// The orbit is drawn in a 1000 x 700 box and scales with its column.
const RADII = [200, 270, 340, 405, 470];
const TILT = 0.65;

const radiusForRing = (ring: number) => RADII[Math.min(ring, RADII.length - 1)];

const nodes = semesters.flatMap((semester, ring) =>
  semester.courses.map((course, i) => ({
    course,
    semester: semester.name,
    status: semester.status,
    radius: radiusForRing(ring),
    start: (i / semester.courses.length) * Math.PI * 2 + ring * 0.7,
  }))
);

function position(radius: number, angle: number) {
  const x = 500 + radius * Math.cos(angle);
  const y = 350 + radius * TILT * Math.sin(angle);
  return { left: `${(x / 10).toFixed(2)}%`, top: `${(y / 7).toFixed(2)}%` };
}

function formatCourseDetail(item: { course: Course; semester: string; status: string }) {
  const hasGrade = Boolean(
    item.course.grade && item.course.grade.trim() && item.course.grade.trim() !== "—"
  );
  const statusOrGrade = hasGrade
    ? item.course.grade
    : item.status === "completed"
      ? "Completed"
      : "In progress";

  return `${item.course.name} · ${item.semester} · ${statusOrGrade}`;
}

function Photo({ className }: { className: string }) {
  return (
    <div className={`overflow-hidden rounded-full border-4 border-blue-500/30 ${className}`}>
      <Image
        src="/images/aurangzeb.jpeg"
        alt="Aurang Zeb"
        width={320}
        height={320}
        priority
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
}

type SelectedNode = {
  course: Course;
  semester: string;
  status: string;
};

export function OrbitHero() {
  const boxRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const paused = useRef(false);
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<SelectedNode | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || reduced) return;

    let frame = 0;
    let angle = 0;
    let last = 0;

    const tick = (time: number) => {
      if (last && !paused.current) angle += (time - last) * 0.00008;
      last = time;
      nodes.forEach((node, i) => {
        const dot = dotRefs.current[i];
        if (dot) Object.assign(dot.style, position(node.radius, node.start + angle));
      });
      frame = requestAnimationFrame(tick);
    };

    // Run only while the orbit is on screen. Hidden tabs pause automatically.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(box);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <div role="region" aria-label="Academic journey by semester">
      {/* Large screens: orbit */}
      <div className="hidden lg:block">
        <div
          ref={boxRef}
          className="relative w-full"
          style={{ aspectRatio: "10 / 7" }}
          onPointerEnter={() => (paused.current = true)}
          onPointerLeave={() => (paused.current = false)}
          onFocus={() => (paused.current = true)}
          onBlur={() => (paused.current = false)}
        >
          <svg viewBox="0 0 1000 700" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {semesters.map((semester, i) => {
              const r = radiusForRing(i);
              return (
                <ellipse
                  key={semester.name}
                  cx={500}
                  cy={350}
                  rx={r}
                  ry={r * TILT}
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity={semester.status === "completed" ? 0.25 : 0.7}
                  strokeDasharray={semester.status === "completed" ? undefined : "8 8"}
                />
              );
            })}
          </svg>

          <Photo className="absolute left-1/2 top-1/2 aspect-square w-[20%] -translate-x-1/2 -translate-y-1/2" />

          {nodes.map((node, i) => (
            <button
              key={`${node.semester}-${node.course.name}`}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              type="button"
              className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
              style={position(node.radius, node.start)}
              aria-label={`${node.course.name}, ${node.semester}`}
              onMouseEnter={() => setSelected(node)}
              onFocus={() => setSelected(node)}
              onClick={() => setSelected(node)}
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: colorOf(node.course.category) }}
              />
            </button>
          ))}
        </div>

        <p className="site-card mt-3 min-h-16 rounded-xl p-4 text-center text-sm" aria-live="polite">
          {selected
            ? formatCourseDetail(selected)
            : "Point at, tap or tab to a dot to see the course."}
        </p>

        <ul className="mt-3 flex flex-wrap justify-center gap-4 text-xs">
          {Object.entries(COLORS).map(([label, color]) => (
            <li key={label} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
              {label}
            </li>
          ))}
        </ul>
      </div>

      {/* Small screens: photo and list */}
      <div className="lg:hidden">
        <Photo className="mx-auto mb-8 h-40 w-40" />
        {semesters.map((semester) => (
          <div key={semester.name} className="mb-6">
            <h3 className="mb-2 text-lg font-semibold">
              {semester.name}
              {semester.status !== "completed" && (
                <span className="site-muted text-sm"> (in progress)</span>
              )}
            </h3>
            <ul className="space-y-1 text-sm">
              {semester.courses.map((course) => {
                const hasGrade = Boolean(
                  course.grade && course.grade.trim() && course.grade.trim() !== "—"
                );
                return (
                  <li key={`${semester.name}-${course.name}`} className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: colorOf(course.category) }}
                    />
                    {course.name}
                    {semester.status === "completed" && hasGrade && (
                      <span className="site-muted">({course.grade})</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}