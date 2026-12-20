"use client";

import { m, MotionConfig } from "motion/react";
import { StaggerItem } from "@/components/motion/Stagger";
import { semesters } from "@/data/academic";
import { site } from "@/config/site";
import { OrbitHero } from "./OrbitHero";


function getInProgressSemester() {
  return semesters.find((s) => s.status !== "completed");
}

function getInProgressCourses() {
  const semester = getInProgressSemester();
  return semester ? semester.courses : [];
}

export default function Hero() {
  const inProgressCourses = getInProgressCourses();

  return (
    <MotionConfig reducedMotion="user">
      <section id="home" className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          {/* Desktop: Two-column layout - Text left, Orbit right */}
          <div className="flex flex-col lg:flex-row items-start justify-between gap-12 lg:gap-16">
            {/* Left: Text content */}
            <div className="flex-1 max-w-2xl lg:max-w-xl w-full lg:pr-8">
              <m.div className="flex flex-col gap-4">
                <StaggerItem>
                  <p className="site-accent mb-4 font-semibold tracking-wide text-sm sm:text-base">
                    BS ARTIFICIAL INTELLIGENCE
                  </p>
                </StaggerItem>

                <StaggerItem>
                  <m.h1
                    className="max-w-4xl text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight"
                    initial={{ y: 12 }}
                    animate={{ y: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                  >
                    Aurang Zeb
                    <span className="site-accent">.</span>
                  </m.h1>
                </StaggerItem>

                <StaggerItem>
                  <m.h2
                    className="mt-4 max-w-3xl text-xl sm:text-2xl md:text-3xl font-semibold"
                    initial={{ y: 12 }}
                    animate={{ y: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7, delay: 0.08 }}
                  >
                    AI &amp; Software Developer
                  </m.h2>
                </StaggerItem>

                <StaggerItem>
                  <p className="site-muted mt-6 max-w-2xl text-base sm:text-lg leading-7">
                    I am a fifth-semester Artificial Intelligence student
                    at Sir Syed CASE Institute of Technology, Islamabad.
                    I am building a strong foundation in programming,
                    mathematics, machine learning, and software engineering.
                  </p>
                </StaggerItem>

                {/* Currently Studying Strip */}
                <StaggerItem>
                  <div className="mt-6 flex items-start gap-3 rounded-xl p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-500/20 dark:border-blue-500/10">
                    <svg className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-blue-600 dark:text-blue-400">Currently studying</p>
                      <p className="mt-1 text-sm text-blue-600 dark:text-blue-400">
                        {inProgressCourses.length > 0
                          ? `${inProgressCourses
                              .map((course) => course.name)
                              .slice(0, 3)
                              .join(", ")}${inProgressCourses.length > 3 ? ` + ${inProgressCourses.length - 3} more` : ""}`
                          : "Fifth-semester BS AI coursework"}
                      </p>
                    </div>
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a
                      href="#projects"
                      className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 transition-colors text-sm"
                    >
                      View Projects
                    </a>

                    <a
                      href="#academic-record"
                      className="site-card rounded-lg px-5 py-2.5 font-semibold hover:border-blue-500 transition-colors text-sm"
                    >
                      Academic Record
                    </a>

                    <a
                      href={site.resumePath}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 px-5 py-2.5 font-semibold text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm"
                      download={site.resumeDownloadName}
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download Resume
                    </a>
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={site.linkedIn}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-gray-100 dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      aria-label="LinkedIn Profile"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                      LinkedIn
                    </a>
                    <a
                      href={site.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-gray-100 dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      aria-label="GitHub Profile"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                      </svg>
                      GitHub
                    </a>
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <p className="site-muted mt-6 text-sm">
                    Open to Summer 2027 internships in AI/ML Engineering, Software Development, and Data Science.
                  </p>
                </StaggerItem>
              </m.div>
            </div>

            {/* Right: Orbit Visualization */}
            <div className="flex-1 w-full lg:w-[500px] lg:min-w-[400px] shrink-0">
              <OrbitHero />
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}