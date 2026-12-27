import { getPublicCv } from "@/lib/public-cv";
import { getAcademic } from "@/lib/academic";
import Navbar from "@/components/public/Navbar";
import Hero from "@/components/public/Hero";
import About from "@/components/public/About";
import Expertise from "@/components/public/Expertise";
import Achievements from "@/components/public/Achievements";
import AcademicRecord from "@/components/public/AcademicRecord";
import Coursework from "@/components/public/Coursework";
import Education from "@/components/public/Education";
import Projects from "@/components/public/Projects";
import Contact from "@/components/public/Contact";
import Footer from "@/components/public/Footer";

export default async function Home() {
  const cv = await getPublicCv();
  const { semesters, coursework } = await getAcademic();
  return (
    <div className="site-shell">
      <Navbar />

      <main id="main-content">
        <Hero />
        <About />
        <Expertise />
        <Achievements />
        <AcademicRecord semesters={semesters} />
        <Coursework coursework={coursework} />
        <Education />
        <Projects cv={cv} />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}