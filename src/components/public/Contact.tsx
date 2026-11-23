
export default function Contact() {
  return (
    <section id="contact" className="px-6 py-24">
      <div className="mx-auto max-w-6xl">

        <p className="mb-3 text-sm font-semibold text-blue-400">
          GET IN TOUCH
        </p>

        <h2 className="text-3xl font-bold text-white md:text-4xl">
          Let@apos s Build Something Meaningful.
        </h2>

        <p className="mt-6 max-w-2xl leading-8 text-gray-400">
          Have an idea, a project, or an opportunity to
          collaborate? I would be glad to connect, exchange
          ideas, and explore how we can create something
          valuable together.
        </p>

        <a
          href="mailto:aurangzebkha313@gmail.com"
          className="mt-8 inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >
          Contact Me
        </a>

      </div>
    </section>
  );
}
