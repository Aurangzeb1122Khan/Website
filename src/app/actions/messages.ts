"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";

export type MessageActionState = { error: string | null };

export async function deleteMessage(messageId: string): Promise<MessageActionState> {
  // Lock #2: verify admin session before mutating data.
  await requireAdmin();

  const id = typeof messageId === "string" ? messageId.trim() : "";
  if (!id) {
    return { error: "Invalid message." };
  }

  const { rows } = await pool.query<{ id: number }>(
    `DELETE FROM contact_messages WHERE id = $1 RETURNING id`,
    [id]
  );

  if (rows.length !== 1) {
    console.error("[deleteMessage] 0 rows deleted for id", id);
    return { error: "Could not delete the message." };
  }

  revalidatePath("/admin/messages");
  return { error: null };
}

export async function markMessageAsRead(messageId: string): Promise<MessageActionState> {
  // Lock #2: verify admin session before mutating data.
  await requireAdmin();

  const id = typeof messageId === "string" ? messageId.trim() : "";
  if (!id) {
    return { error: "Invalid message." };
  }

  // pg UPDATE replaces Supabase .update(). The DB can block silently (0 rows,
  // no error), so we must check a row really changed.
  const { rows } = await pool.query<{ id: number }>(
    `UPDATE contact_messages SET is_read = TRUE WHERE id = $1 RETURNING id`,
    [id]
  );

  if (rows.length !== 1) {
    console.error("[markMessageAsRead] 0 rows changed for id", id);
    return { error: "Could not mark the message as read." };
  }

  revalidatePath("/admin/messages");
  return { error: null };
}
