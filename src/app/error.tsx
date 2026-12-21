"use client"

export default function Error({
  reset,
}: {
  reset: () => void
}) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-neutral-950 text-neutral-100">
      <div className="nexus-card text-center max-w-sm w-full">
        <h2 className="nexus-heading text-xl mb-4">Something went wrong</h2>
        <p className="nexus-description mb-6">An unexpected error occurred.</p>
        <button
          onClick={() => reset()}
          className="nexus-btn nexus-btn-primary"
        >
          Try again
        </button>
      </div>
    </main>
  )
}
