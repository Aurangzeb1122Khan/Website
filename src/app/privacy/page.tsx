import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy | NEXUS",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">Privacy</h1>
      <p className="mt-2 text-sm text-neutral-400">
        Last updated: 2026-04-18
      </p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">What this site stores</h2>
        <p className="text-sm text-neutral-300">
          This site stores only what is needed to operate it. There is no
          third-party analytics, advertising, or tracking on this site.
        </p>
        <ul className="list-disc space-y-2 pl-5 text-sm text-neutral-300">
          <li>
            <strong>Contact form submissions.</strong> When you use the contact
            form, the name, email address, subject, and message you type are
            stored in the site&apos;s database so the site owner can read and
            reply to them. Your IP address is hashed and stored alongside the
            submission to enforce a per-visitor rate limit (about 5 submissions
            per hour).
          </li>
          <li>
            <strong>Session cookies.</strong> The site sets a single session
            cookie (<code>nexus_session</code>) for the site owner&apos;s admin
            login. It is HttpOnly and is never set for visitors.
          </li>
        </ul>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">What it is used for</h2>
        <p className="text-sm text-neutral-300">
          Contact submissions are used only to read and reply to your message.
          They are not sold, shared, or used for marketing. The hashed IP is
          used only to prevent abuse of the contact form.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Retention and deletion</h2>
        <p className="text-sm text-neutral-300">
          Contact submissions are kept until the site owner deletes them. To
          ask for your submission to be removed, email the site owner at the
          address shown on the CV page; please include the name and email you
          used in the form so the record can be located.
        </p>
      </section>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Links</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-neutral-300">
          <li>
            <Link href="/" className="text-blue-400 hover:underline">
              Back to the CV
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}