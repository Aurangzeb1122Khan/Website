
export type Course = {
  name: string;
  grade: string;
  category: string;
};

export type Semester = {
  name: string;
  gpa: number | null;
  cumulativeGpa: number | null;
  status: "completed" | "in-progress";
  courses: Course[];
};

export const semesters: Semester[] = [
  {
    name: "Fall 2024",
    gpa: 3.11,
    cumulativeGpa: 3.11,
    status: "completed",
    courses: [
      { name: "Application of ICT", grade: "B-", category: "Systems" },
      { name: "Programming Fundamentals", grade: "A-", category: "Software" },
      { name: "Functional English", grade: "B-", category: "Other" },
      { name: "Islamic Studies/Ethics", grade: "B", category: "Other" },
      { name: "Discrete Structures", grade: "B+", category: "Mathematics" },
    ],
  },
  {
    name: "Spring 2025",
    gpa: 3.59,
    cumulativeGpa: 3.37,
    status: "completed",
    courses: [
      { name: "Digital Logic Design", grade: "A", category: "Systems" },
      { name: "Object Oriented Programming", grade: "B+", category: "Software" },
      { name: "Database Systems", grade: "A-", category: "Software" },
      { name: "Calculus and Analytic Geometry", grade: "A", category: "Mathematics" },
      { name: "Software Engineering", grade: "B", category: "Software" },
    ],
  },
  {
    name: "Fall 2025",
    gpa: 3.26,
    cumulativeGpa: 3.33,
    status: "completed",
    courses: [
      { name: "Programming for AI", grade: "B", category: "AI & Data" },
      { name: "Computer Networks", grade: "A", category: "Systems" },
      { name: "Data Structures and Algorithms", grade: "B", category: "Software" },
      { name: "Information Security", grade: "C+", category: "Systems" },
      { name: "Linear Algebra", grade: "A-", category: "Mathematics" },
      { name: "Probability and Statistics", grade: "A-", category: "AI & Data" },
    ],
  },
  {
    name: "Spring 2026",
    gpa: 3.39,
    cumulativeGpa: 3.34,
    status: "completed",
    courses: [
      { name: "Advanced Statistics", grade: "A", category: "AI & Data" },
      { name: "Artificial Intelligence", grade: "B", category: "AI & Data" },
      { name: "Computer Organization and Assembly", grade: "A-", category: "Systems" },
      { name: "Expository Writing", grade: "B", category: "Other" },
      { name: "Applied Physics", grade: "B", category: "Mathematics" },
      { name: "Multi-variable Calculus", grade: "A-", category: "Mathematics" },
    ],
  },
  {
    name: "Fall 2026",
    gpa: null,
    cumulativeGpa: null,
    status: "in-progress",
    courses: [
      { name: "Machine Learning", grade: "In progress", category: "AI & Data" },
      { name: "Theory of Automata", grade: "In progress", category: "Theory" },
      { name: "Operating Systems", grade: "In progress", category: "Systems" },
      { name: "Web Engineering", grade: "In progress", category: "Software" },
      { name: "Introduction to Management", grade: "In progress", category: "Other" },
      { name: "Introduction to Marketing", grade: "In progress", category: "Other" },
    ],
  },
];

export const education = [
  {
    qualification: "BS Artificial Intelligence",
    institution: "Sir Syed CASE Institute of Technology, Islamabad",
    period: "Fall 2024 – Present",
    result: "CGPA: 3.34",
  },
  {
    qualification: "Intermediate in Computer Science (ICS)",
    institution: "FBISE Islamabad",
    period: "2023",
    result: "822 / 1100",
  },
  {
    qualification: "Secondary School Certificate — Science",
    institution: "BISE Kohat",
    period: "2021",
    result: "1000 / 1100 · Grade A-1",
  },
];

export const coursework = [
  { name: "Artificial Intelligence", grade: "B", category: "AI & Data" },
  { name: "Machine Learning", grade: "In progress", category: "AI & Data" },
  { name: "Programming for AI", grade: "B", category: "AI & Data" },
  { name: "Advanced Statistics", grade: "A", category: "AI & Data" },
  { name: "Probability and Statistics", grade: "A-", category: "AI & Data" },

  { name: "Linear Algebra", grade: "A-", category: "Mathematics" },
  { name: "Calculus and Analytic Geometry", grade: "A", category: "Mathematics" },
  { name: "Multi-variable Calculus", grade: "A-", category: "Mathematics" },
  { name: "Discrete Structures", grade: "B+", category: "Mathematics" },

  { name: "Operating Systems", grade: "In progress", category: "Systems" },
  { name: "Computer Networks", grade: "A", category: "Systems" },
  { name: "Digital Logic Design", grade: "A", category: "Systems" },
  { name: "Computer Organization and Assembly", grade: "A-", category: "Systems" },
  { name: "Information Security", grade: "C+", category: "Systems" },

  { name: "Programming Fundamentals", grade: "A-", category: "Software" },
  { name: "Object Oriented Programming", grade: "B+", category: "Software" },
  { name: "Data Structures and Algorithms", grade: "B", category: "Software" },
  { name: "Database Systems", grade: "A-", category: "Software" },
  { name: "Software Engineering", grade: "B", category: "Software" },
  { name: "Web Engineering", grade: "In progress", category: "Software" },

  { name: "Theory of Automata", grade: "In progress", category: "Theory" },
];
