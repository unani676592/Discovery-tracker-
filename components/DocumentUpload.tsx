"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Loader2, FileText, ExternalLink } from "lucide-react";
import { supabase, DOCUMENTS_BUCKET } from "@/lib/supabase";
import type { DocumentRequest } from "@/lib/types";

interface Props {
  doc: DocumentRequest;
}

export function DocumentUpload({ doc }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canReplace = doc.status === "Needs Fix" || doc.status === "Rejected";
  const hasFile = Boolean(doc.file_url);

  async function handleFile(file: File) {
    setError(null);
    setUploading(true);

    // Namespaced, collision-resistant path within the public bucket.
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const path = `${doc.matter_id}/${doc.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(DOCUMENTS_BUCKET)
      .upload(path, file, { upsert: true, contentType: file.type || undefined });

    if (uploadError) {
      setUploading(false);
      setError(uploadError.message);
      return;
    }

    const { data: pub } = supabase.storage.from(DOCUMENTS_BUCKET).getPublicUrl(path);

    const { error: updateError } = await supabase
      .from("document_requests")
      .update({
        status: "Uploaded",
        file_url: pub.publicUrl,
        file_name: file.name,
        uploaded_at: new Date().toISOString(),
        // Clear a prior reviewer note now that a fresh file was provided.
        reviewer_notes: null,
      })
      .eq("id", doc.id);

    setUploading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }
    startTransition(() => router.refresh());
  }

  const busy = uploading || isPending;

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      {hasFile && doc.file_url && (
        <a
          href={doc.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700"
        >
          <FileText className="h-3.5 w-3.5" />
          <span className="max-w-[12rem] truncate">{doc.file_name ?? "View file"}</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className={[
          "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
          hasFile && !canReplace
            ? "text-gray-600 ring-1 ring-inset ring-gray-200 hover:bg-gray-50"
            : "bg-[#2563EB] text-white hover:bg-blue-700",
        ].join(" ")}
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <UploadCloud className="h-4 w-4" />
        )}
        {busy
          ? "Uploading…"
          : canReplace
            ? "Re-upload"
            : hasFile
              ? "Replace file"
              : "Upload"}
      </button>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
