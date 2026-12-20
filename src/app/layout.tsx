import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import ThemeProvider from "@/components/providers/ThemeProvider";
import MotionProvider from "@/components/motion/MotionProvider";
import ScrollProgress from "@/components/motion/ScrollProgress";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Aurang Zeb | AI & Software Developer",
    template: "%s | Aurang Zeb",
  },
  description:
    "Portfolio of Aurang Zeb, a BS Artificial Intelligence student at Sir Syed CASE Institute of Technology, Islamabad. Specializing in AI/ML, software development, and full-stack web engineering.",
  keywords: [
    "Aurang Zeb",
    "AI Developer",
    "Software Engineer",
    "Machine Learning",
    "Artificial Intelligence",
    "Portfolio",
    "Next.js",
    "React",
    "TypeScript",
    "Supabase",
  ],
  authors: [{ name: "Aurang Zeb" }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Aurang Zeb | AI & Software Developer",
    description:
      "Portfolio of Aurang Zeb, a BS Artificial Intelligence student specializing in AI/ML, software development, and full-stack web engineering.",
    siteName: "Aurang Zeb Portfolio",
  },
  };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sora.variable} ${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <ScrollProgress />
        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-white focus:text-blue-600 focus:border-2 focus:border-blue-600 focus:rounded-md focus:outline-none"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}