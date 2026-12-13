export type Course = {
  name: string;
  grade: string;
  category: string;
  showInCoursework?: boolean;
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
      { name: "Application of ICT", grade: "B-", category: "Systems", showInCoursework: false },
      { name: "Programming Fundamentals", grade: "A-", category: "Software" },
      { name: "Functional English", grade: "B-", category: "Other", showInCoursework: false },
      { name: "Islamic Studies/Ethics", grade: "B", category: "Other", showInCoursework: false },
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
      { name: "Expository Writing", grade: "B", category: "Other", showInCoursework: false },
      { name: "Applied Physics", grade: "B", category: "Mathematics", showInCoursework: false },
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
      { name: "Introduction to Management", grade: "In progress", category: "Other", showInCoursework: false },
      { name: "Introduction to Marketing", grade: "In progress", category: "Other", showInCoursework: false },
    ],
  },
];

const completed = semesters.filter((s) => s.status === "completed");
export const completedCount = completed.length;
export const currentCgpa = completed.at(-1)?.cumulativeGpa?.toFixed(2);

export const coursework = semesters
  .flatMap((s) => s.courses)
  .filter((c) => c.showInCoursework !== false);

export type EducationItem = {
  qualification: string;
  institution: string;
  location: string;
  period: string;
  result: string;
  board?: string;
  logo?: string;
  boardLogo?: string;
  photo?: string;
  mapUrl?: string;
};

export const education: EducationItem[] = [
  {
    qualification: "BS Artificial Intelligence",
    institution: "Sir Syed CASE Institute of Technology",
    location: "Islamabad",
    period: "Fall 2024 – Present",
    result: `CGPA: ${currentCgpa}`,
    board: undefined,
    logo: "logos/case.png",
    boardLogo: undefined,
    photo: "case-campus.png",
    mapUrl: "https://www.google.com/maps/search/Sir+Syed+CASE+Institute+of+Technology+Islamabad",
  },
  {
    qualification: "Intermediate in Computer Science (ICS)",
    institution: "Punjab College of Commerce",
    location: "Plot 661, Peshawar Road, near Golra Mor, Naseerabad H-13, Rawalpindi",
    period: "2023",
    result: "822 / 1100",
    board: "FBISE Islamabad",
    logo: "logos/punjab-college.png",
    boardLogo: "logos/fbise.png",
    photo: undefined,
    mapUrl: "https://www.google.com/maps/search/Punjab+College+of+Commerce+Rawalpindi",
  },
  {
    qualification: "Secondary School Certificate — Science",
    institution: "Cambridge Public School & College",
    location: "Gul Mahmood Market, Sadda, District Kurram",
    period: "2021",
    result: "1000 / 1100 · Grade A-1",
    board: "BISE Kohat",
    logo: "logos/cambridge-school.png",
    boardLogo: "logos/bise-kohat.png",
    photo: undefined,
    mapUrl: "https://www.google.com/maps/search/Cambridge+Public+School+&+College+Kurram",
  },
];