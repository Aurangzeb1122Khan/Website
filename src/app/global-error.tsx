"use client"

export default function GlobalError({
  reset,
}: {
  reset: () => void
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#12151c] text-neutral-100 min-h-screen flex flex-col items-center justify-center p-6">
        <main className="text-center max-w-sm w-full">
          <h2 className="text-xl font-bold mb-4">Something went wrong</h2>
          <p className="mb-6">An unexpected error occurred.</p>
          <button
            onClick={() => reset()}
            className="nexus-btn nexus-btn-primary"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
