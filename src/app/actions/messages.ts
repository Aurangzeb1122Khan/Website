"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";

export type MessageActionState = { error: string | null };

export async function markMessageAsRead(messageId: string): Promise<MessageActionState> {
  // Lock #2: verify admin session before mutating data.
  await requireAdmin();

  const id = typeof messageId === "string" ? messageId.trim() : "";
  if (!id) {
    return { error: "Invalid message." };
  }

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ is_read: true })
    .eq("id", id)
    .select("id");

  // Check that a row really changed: the database can block silently.
  if (error || !data || data.length !== 1) {
    console.error("[markMessageAsRead] failed:", error?.message ?? "0 rows changed");
    return { error: "Could not mark the message as read." };
  }

  revalidatePath("/admin/messages");
  return { error: null };
}