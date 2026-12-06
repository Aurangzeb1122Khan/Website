import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";
import { markMessageAsRead } from "@/app/actions/messages";

export const metadata: Metadata = {
  title: "Messages Inbox | NEXUS Admin",
  robots: { index: false, follow: false },
};

type ContactMessage = {
  id: string;
  name?: string | null;
  email?: string | null;
  subject?: string | null;
  message?: string | null;
  is_read?: boolean | null;
  created_at?: string | null;
};

async function MessagesList() {
  // Lock #2: runs on every request and redirects non-admins to /login.
  await requireAdmin();

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[admin messages] load failed:", error.message);
    return (
      <p
        role="alert"
        className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
      >
        Could not load messages. Please try again.
      </p>
    );
  }

  const messages = (data ?? []) as ContactMessage[];

  if (messages.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-neutral-800 bg-neutral-900/50 p-6 text-sm text-neutral-400">
        No messages in the inbox yet.
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {messages.map((item) => {
        const unread = !item.is_read;

        async function handleMarkRead() {
          "use server";
          await markMessageAsRead(item.id);
        }

        return (
          <article
            key={item.id}
            className={`rounded-xl border p-5 transition ${
              unread
                ? "border-emerald-500/40 bg-neutral-900/80"
                : "border-neutral-800 bg-neutral-950/60"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-neutral-100">
                    {item.subject || "No subject"}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      unread
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-neutral-800 text-neutral-400"
                    }`}
                  >
                    {unread ? "Unread" : "Read"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-400">
                  From {item.name || "Visitor"} ({item.email || "no email"})
                  {item.created_at
                    ? ` • ${new Date(item.created_at).toLocaleString()}`
                    : ""}
                </p>
              </div>

              {unread ? (
                <form action={handleMarkRead}>
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-neutral-950 hover:bg-emerald-400"
                  >
                    Mark as read
                  </button>
                </form>
              ) : null}
            </div>

            <p className="mt-3 whitespace-pre-line text-sm text-neutral-300">
              {item.message || ""}
            </p>
          </article>
        );
      })}
    </div>
  );
}

function MessagesFallback() {
  return (
    <div className="mt-6 space-y-3">
      <div className="h-24 animate-pulse rounded-xl bg-neutral-900" />
      <div className="h-24 animate-pulse rounded-xl bg-neutral-900" />
    </div>
  );
}

export default function AdminMessagesPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex items-center justify-between border-b border-neutral-800 pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
            NEXUS Admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-neutral-100">
            Messages Inbox
          </h1>
        </div>

        <Link
          href="/admin"
          className="rounded-lg border border-neutral-800 px-3 py-1.5 text-sm text-neutral-300 hover:bg-neutral-900"
        >
          Back to Dashboard
        </Link>
      </div>

      <Suspense fallback={<MessagesFallback />}>
        <MessagesList />
      </Suspense>
    </main>
  );
}