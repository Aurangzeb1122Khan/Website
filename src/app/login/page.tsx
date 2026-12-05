import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In | NEXUS",
  description: "Sign in to manage NEXUS portfolio content.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-4">
      <div className="w-full max-w-sm rounded-xl border border-neutral-800 bg-neutral-900/60 p-6">
        <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
          NEXUS
        </p>
        <h1 className="mt-1 text-xl font-semibold text-neutral-100">
          Admin Sign In
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Sign in with your administrator account to manage content.
        </p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
