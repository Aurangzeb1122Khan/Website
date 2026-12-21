import Link from "next/link"

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-neutral-950 text-neutral-100">
      <div className="nexus-card text-center max-w-sm w-full">
        <h2 className="nexus-heading text-xl mb-4">Not Found</h2>
        <p className="nexus-description mb-6">The page you’re looking for doesn’t exist.</p>
        <Link
          href="/"
          className="nexus-btn nexus-btn-primary"
        >
          Go home
        </Link>
      </div>
    </main>
  )
}
