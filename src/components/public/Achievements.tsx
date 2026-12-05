"use client";

const achievements = [
  {
    label: "Current CGPA",
    value: "3.34",
    description: "Cumulative across 4 semesters",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    label: "Degree Program",
    value: "BS Artificial Intelligence",
    description: "Sir Syed CASE Institute of Technology",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    label: "Current Semester",
    value: "5th Semester",
    description: "Fall 2026 (In Progress)",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    label: "Core Subjects Completed",
    value: "24+",
    description: "Mathematics, AI, Systems, Software",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
  },
  {
    label: "Technologies Learned",
    value: "15+",
    description: "Python, TypeScript, React, SQL, ML Libraries",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  },
  {
    label: "Projects Built",
    value: "3+",
    description: "Portfolio, ML Experiments, Web Apps",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  },
];

export default function Achievements() {
  return (
    <section id="achievements" className="px-6 py-20 bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-900/10 dark:to-transparent">
      <div className="mx-auto max-w-6xl">
        <p className="site-accent mb-3 text-sm font-semibold">
          KEY METRICS
        </p>

        <h2 className="text-3xl font-bold md:text-4xl">
          Academic & Technical Achievements
        </h2>

        <p className="site-muted mt-4 max-w-2xl">
          A snapshot of my academic progress and technical skill development
          through the BS Artificial Intelligence program.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((achievement, index) => (
            <div
              key={index}
              className="site-card group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:shadow-lg hover:border-blue-500/30 dark:hover:border-blue-500/20"
            >
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="site-tag text-xs">Verified</span>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-blue-600/10 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:bg-blue-600/20 dark:group-hover:bg-blue-500/20 transition-colors">
                  {achievement.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="site-muted text-sm font-medium">{achievement.label}</p>
                  <p className="mt-1 text-2xl font-bold truncate">{achievement.value}</p>
                  <p className="mt-2 text-sm site-muted">{achievement.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 p-6 site-card rounded-2xl border-blue-500/20 dark:border-blue-500/10">
          <h3 className="text-lg font-bold flex items-center gap-2">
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
      </div>
    </section>
  );
}