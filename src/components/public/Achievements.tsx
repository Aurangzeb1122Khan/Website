"use client";

import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import Reveal from "@/components/motion/Reveal";
import HoverLift from "@/components/motion/HoverLift";
import { semesters, completedCount, currentCgpa } from "@/data/academic";

const completedCoursesCount = semesters
  .filter((s) => s.status === "completed")
  .flatMap((s) => s.courses).length;

const formattedCgpa =
  currentCgpa && String(currentCgpa).trim() ? String(currentCgpa).trim() : "—";

export default function Achievements() {
  return (
    <section
      id="achievements"
      className="bg-gradient-to-b from-blue-50/50 to-transparent px-6 py-20 dark:from-blue-900/10 dark:to-transparent"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="site-accent mb-3 text-sm font-semibold">
            KEY METRICS
          </p>

          <h2 className="text-3xl font-bold md:text-4xl">
            Academic &amp; Technical Achievements
          </h2>

          <p className="site-muted mt-4 max-w-2xl">
            A snapshot of my academic progress and technical skill development
            through the BS Artificial Intelligence program.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <Stagger className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Current CGPA */}
            <StaggerItem className="h-full">
              <HoverLift className="h-full">
                <div className="site-card group relative h-full overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-blue-500/30 hover:shadow-lg dark:hover:border-blue-500/20">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 transition-colors group-hover:bg-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:group-hover:bg-blue-500/20">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="site-muted text-sm font-medium">Current CGPA</p>
                      <p className="mt-1 truncate text-2xl font-bold">{formattedCgpa}</p>
                      <p className="site-muted mt-2 text-sm">
                        Cumulative across {completedCount} completed semesters
                      </p>
                    </div>
                  </div>
                </div>
              </HoverLift>
            </StaggerItem>

            {/* Degree Program */}
            <StaggerItem className="h-full">
              <HoverLift className="h-full">
                <div className="site-card group relative h-full overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-blue-500/30 hover:shadow-lg dark:hover:border-blue-500/20">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 transition-colors group-hover:bg-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:group-hover:bg-blue-500/20">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="site-muted text-sm font-medium">Degree Program</p>
                      <p className="mt-1 text-2xl font-bold">BS Artificial Intelligence</p>
                      <p className="site-muted mt-2 text-sm">
                        Sir Syed CASE Institute of Technology
                      </p>
                    </div>
                  </div>
                </div>
              </HoverLift>
            </StaggerItem>

            {/* Core Subjects Completed */}
            <StaggerItem className="h-full">
              <HoverLift className="h-full">
                <div className="site-card group relative h-full overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:border-blue-500/30 hover:shadow-lg dark:hover:border-blue-500/20">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 transition-colors group-hover:bg-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:group-hover:bg-blue-500/20">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="site-muted text-sm font-medium">Core Subjects Completed</p>
                      <p className="mt-1 truncate text-2xl font-bold">{completedCoursesCount}+</p>
                      <p className="site-muted mt-2 text-sm">
                        Mathematics, AI, Systems, Software
                      </p>
                    </div>
                  </div>
                </div>
              </HoverLift>
            </StaggerItem>
          </Stagger>
        </Reveal>

        <Reveal delay={0.2}>
          <div className="site-card mt-6 rounded-2xl border-blue-500/20 p-6 dark:border-blue-500/10">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <svg className="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Currently Seeking
            </h3>
            <p className="site-muted mt-3">
              Summer 2027 internship opportunities in AI/ML Engineering,
              Software Development, or Data Science. Available for remote
              and on-site positions. Expected graduation: Spring 2028.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}