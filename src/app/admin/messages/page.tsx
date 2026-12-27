import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { markMessageAsRead, deleteMessage } from "@/app/actions/messages";
import RefreshButton from "@/components/admin/RefreshButton";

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

async function fetchMessages(): Promise<ContactMessage[] | null> {
  try {
    const { rows } = await pool.query<ContactMessage>(
      `SELECT id, name, email, subject, message, is_read, created_at
       FROM contact_messages
       ORDER BY created_at DESC`
    );
    return rows;
  } catch (err) {
    console.error("[admin messages] fetch failed:", err);
    return null;
  }
}

function MessagesListContent({ messages }: { messages: ContactMessage[] }) {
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
              <form action={async () => { "use server"; await deleteMessage(item.id); }}>
                <button
                  type="submit"
                  className="rounded-lg bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/25"
                >
                  Delete
                </button>
              </form>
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

function MessagesListError() {
  return (
    <p
      role="alert"
      className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
    >
      Could not load messages. Please try again.
    </p>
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

async function MessagesPageContent() {
  await requireAdmin();
  const messages = await fetchMessages();

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-neutral-100">
        Messages Inbox
      </h1>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-neutral-400">
          Newest first. Click Refresh to re-fetch the inbox.
        </p>
        <RefreshButton />
      </div>

      {messages === null ? <MessagesListError /> : (
        <MessagesListContent messages={messages} />
      )}
    </main>
  );
}

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<MessagesFallback />}>
      <MessagesPageContent />
    </Suspense>
  );
}
