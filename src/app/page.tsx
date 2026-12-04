import Navbar from "@/components/public/Navbar";
import Hero from "@/components/public/Hero";
import About from "@/components/public/About";
import AcademicRecord from "@/components/public/AcademicRecord";
import Coursework from "@/components/public/Coursework";
import Education from "@/components/public/Education";
import Projects from "@/components/public/Projects";
import Contact from "@/components/public/Contact";
import Footer from "@/components/public/Footer";

export default function Home() {
  return (
    <div className="site-shell">
      <Navbar />

      <main>
        <Hero />
        <About />
        <AcademicRecord />
        <Coursework />
        <Education />
        <Projects />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}