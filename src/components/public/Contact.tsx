
import ContactForm from "@/components/portal/ContactForm";
export default function Contact() {
  return (
    <section id="contact" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">

        <p className="site-accent mb-3 text-sm font-semibold">
          GET IN TOUCH
        </p>

        <h2 className="text-3xl font-bold md:text-4xl">
          Lets Learn and Build Together.
        </h2>

        <p className="site-muted mt-5 max-w-2xl leading-8">
          I am interested in internships, collaborative
          opportunities, and practical projects related to
          artificial intelligence and software development.
        </p>

        <a
          href="mailto:aurangzeb.ai.pk@gmail.com"
          className="mt-8 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Email Me
                  <div className="site-card mt-10 max-w-2xl rounded-2xl p-6">
          <h3 className="mb-5 text-xl font-bold">Send a Message</h3>
          <ContactForm />
        </div>
        </a>

      </div>
    </section>
  );
}
