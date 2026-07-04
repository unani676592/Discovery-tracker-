"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { DOCUMENTS_BUCKET } from "@/lib/supabase";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const ACCEPTED_EXT = /\.(pdf|jpe?g|png|webp)$/i;

export interface UploadResult {
  ok: boolean;
  error?: string;
  url?: string;
}

/**
 * Client Portal document upload.
 *
 * Uploads the file to the public `documents` bucket at
 * `{matter_id}/{document_request_id}/{timestamp}-{filename}`, records the public
 * URL on the document request (status → Uploaded), logs an activity, and
 * recomputes the matter's completion percentage so the paralegal dashboard stays
 * accurate. A fresh upload also clears any prior reviewer note (Needs Fix /
 * Rejected re-uploads).
 *
 * Note: the schema columns are `file_url` / `file_name` / `reviewer_notes`, and
 * the activity row uses `actor` / `action` / `detail` (there is no
 * `activity_type` / `description` column in this project's schema).
 */
export async function uploadDocument(formData: FormData): Promise<UploadResult> {
  const file = formData.get("file");
  const documentId = String(formData.get("documentId") ?? "");
  const matterId = String(formData.get("matterId") ?? "");
  const title = String(formData.get("title") ?? "document");

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "No file provided." };
  }
  if (!documentId || !matterId) {
    return { ok: false, error: "Missing document context." };
  }

  // Server-side guard mirroring the client validation.
  const typeOk = ACCEPTED_TYPES.has(file.type) || ACCEPTED_EXT.test(file.name);
  if (!typeOk) {
    return { ok: false, error: "Unsupported file type. Use PDF, JPG, PNG, or WEBP." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "File is larger than 10 MB." };
  }

  const supabase = await createClient();

  // Namespaced, collision-resistant path within the public bucket.
  const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const path = `${matterId}/${documentId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .upload(path, file, {
      contentType: file.type || undefined,
      upsert: true,
    });
  if (uploadError) {
    return { ok: false, error: `Upload failed: ${uploadError.message}` };
  }

  const { data: pub } = supabase.storage.from(DOCUMENTS_BUCKET).getPublicUrl(path);
  const publicUrl = pub.publicUrl;

  const { error: updateError } = await supabase
    .from("document_requests")
    .update({
      status: "Uploaded",
      file_url: publicUrl,
      file_name: file.name,
      uploaded_at: new Date().toISOString(),
      // A fresh file supersedes prior reviewer feedback (Needs Fix / Rejected).
      reviewer_notes: null,
    })
    .eq("id", documentId);
  if (updateError) {
    return { ok: false, error: `Could not save the upload: ${updateError.message}` };
  }

  // Activity feed entry (client-actor upload, naming the document).
  await supabase.from("activities").insert({
    matter_id: matterId,
    actor: "client",
    action: "uploaded",
    detail: `Uploaded "${title}"`,
  });

  // Recompute the matter's completion % (share of Approved documents) so the
  // paralegal dashboard stays accurate. Best-effort: ignore the result so an
  // un-migrated database (missing the column) still completes the upload.
  const { data: siblings } = await supabase
    .from("document_requests")
    .select("status")
    .eq("matter_id", matterId);
  if (siblings && siblings.length > 0) {
    const approved = siblings.filter((d) => d.status === "Approved").length;
    const pct = Math.round((approved / siblings.length) * 100);
    await supabase
      .from("matters")
      .update({ completion_percentage: pct })
      .eq("id", matterId);
  }

  revalidatePath("/client");
  revalidatePath("/dashboard");

  return { ok: true, url: publicUrl };
}

export interface StoredChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

/**
 * Load the persisted Ask AI conversation for a single document request, oldest
 * first, so the drawer can resume the conversation when it is reopened.
 */
export async function loadChatHistory(documentId: string): Promise<StoredChatMessage[]> {
  if (!documentId) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("chat_history")
    .select("id, role, content")
    .eq("document_request_id", documentId)
    .order("created_at", { ascending: true });
  return (data ?? []) as StoredChatMessage[];
}
