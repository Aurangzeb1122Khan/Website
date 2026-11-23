
import Navbar from "@/components/public/Navbar";
import Hero from "@/components/public/Hero";
import About from "@/components/public/About";
import Expertise from "@/components/public/Expertise";
import Projects from "@/components/public/Projects";
import Contact from "@/components/public/Contact";
import Footer from "@/components/public/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950">

      <Navbar />

      <Hero />

      <About />

      <Expertise />

      <Projects />

      <Contact />

      <Footer />

    </main>
  );
}
