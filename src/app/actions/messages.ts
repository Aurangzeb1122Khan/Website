"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";

export type MessageActionState = { error: string | null };

export async function markMessageAsRead(messageId: string): Promise<MessageActionState> {
  // Lock #2: verify admin session before mutating data.
  await requireAdmin();

  const id = messageId.trim();
  if (!id) {
    return { error: "Invalid message ID." };
  }

  const supabase = await createSupabaseAuthClient();
  const { error } = await supabase
    .from("contact_messages")
    .update({ is_read: true })
    .eq("id", id);

  if (error) {
    return { error: "Could not mark message as read." };
  }

  revalidatePath("/admin/messages");
  return { error: null };
}
