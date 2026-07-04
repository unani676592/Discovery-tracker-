"use client";

import {
  useCallback,
  useRef,
  useState,
  useTransition,
  type DragEvent,
} from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  UploadCloud,
  FileText,
  ExternalLink,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock3,
} from "lucide-react";
import { uploadDocument } from "@/app/(app)/client/actions";
import type { DocumentRequest } from "@/lib/types";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const ACCEPTED_EXT = /\.(pdf|jpe?g|png|webp)$/i;

type Phase = "idle" | "uploading" | "success";

function validate(file: File): string | null {
  const typeOk = ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXT.test(file.name);
  if (!typeOk) return "Unsupported file type. Please upload a PDF, JPG, PNG, or WEBP.";
  if (file.size > MAX_BYTES) return "File is too large. The maximum size is 10 MB.";
  return null;
}

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentUpload({ doc }: { doc: DocumentRequest }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const [, startTransition] = useTransition();

  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");

  const canUpload =
    doc.status === "Missing" || doc.status === "Needs Fix" || doc.status === "Rejected";
  const isReupload = doc.status === "Needs Fix" || doc.status === "Rejected";

  const clearPreview = useCallback(() => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPreview(null);
  }, []);

  const reset = useCallback(() => {
    clearPreview();
    setFile(null);
    setError(null);
    setPhase("idle");
    setDragging(false);
  }, [clearPreview]);

  const closeModal = useCallback(() => {
    setOpen(false);
    reset();
  }, [reset]);

  const selectFile = useCallback(
    (f: File) => {
      setError(null);
      const problem = validate(f);
      if (problem) {
        setError(problem);
        return;
      }
      clearPreview();
      setFile(f);
      if (f.type.startsWith("image/")) {
        const url = URL.createObjectURL(f);
        previewRef.current = url;
        setPreview(url);
      }
    },
    [clearPreview],
  );

  const onDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragging(false);
      if (phase !== "idle") return;
      const f = e.dataTransfer.files?.[0];
      if (f) selectFile(f);
    },
    [phase, selectFile],
  );

  async function handleUpload() {
    if (!file) return;
    setError(null);
    setPhase("uploading");

    const fd = new FormData();
    fd.append("file", file);
    fd.append("documentId", doc.id);
    fd.append("matterId", doc.matter_id);
    fd.append("title", doc.title);

    const res = await uploadDocument(fd);

    if (!res.ok) {
      setPhase("idle");
      setError(res.error ?? "Something went wrong. Please try again.");
      return;
    }

    setPhase("success");
    // Let the success micro-interaction play, then refresh the checklist.
    setTimeout(() => {
      startTransition(() => router.refresh());
      closeModal();
    }, 1100);
  }

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      {doc.file_url && (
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

      {canUpload ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <UploadCloud className="h-4 w-4" />
          {isReupload ? "Re-upload" : "Upload"}
        </button>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#2563EB]">
          <Clock3 className="h-4 w-4" />
          Awaiting review
        </span>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
              onClick={phase === "uploading" ? undefined : closeModal}
            />

            {/* Panel */}
            <motion.div
              role="dialog"
              aria-modal="true"
              className="relative w-full rounded-t-2xl bg-white p-6 text-left shadow-xl sm:max-w-lg sm:rounded-2xl"
              initial={{ y: 28, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 28, opacity: 0, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-gray-900">
                    {isReupload ? "Re-upload document" : "Upload document"}
                  </h3>
                  <p className="mt-0.5 truncate text-sm text-gray-500">{doc.title}</p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={phase === "uploading"}
                  className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600 disabled:opacity-40"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Reviewer feedback to address on a re-upload */}
              {isReupload && doc.reviewer_notes && (
                <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 ring-1 ring-inset ring-amber-200">
                  {doc.reviewer_notes}
                </p>
              )}

              <div className="mt-4">
                {phase === "success" ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
                    <motion.div
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 260, damping: 16 }}
                      className="rounded-full bg-green-50 p-3"
                    >
                      <CheckCircle2 className="h-8 w-8 text-[#22C55E]" />
                    </motion.div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        Uploaded successfully
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Your document was sent for review.
                      </p>
                    </div>
                  </div>
                ) : file ? (
                  <>
                    {/* Selected file preview */}
                    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3">
                      {preview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={preview}
                          alt=""
                          className="h-14 w-14 rounded-lg object-cover ring-1 ring-gray-200"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-red-50 ring-1 ring-inset ring-red-100">
                          <FileText className="h-6 w-6 text-[#EF4444]" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-400">{humanSize(file.size)}</p>
                      </div>
                      {phase === "idle" && (
                        <button
                          type="button"
                          onClick={() => {
                            clearPreview();
                            setFile(null);
                          }}
                          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600"
                          aria-label="Remove file"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {phase === "uploading" && (
                      <div className="mt-3">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                          <motion.div
                            className="h-full rounded-full bg-[#2563EB]"
                            initial={{ width: "0%" }}
                            animate={{ width: "90%" }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                          />
                        </div>
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Uploading…
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  /* Drag & drop zone */
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setDragging(false);
                    }}
                    onDrop={onDrop}
                    onClick={() => inputRef.current?.click()}
                    className={[
                      "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
                      dragging
                        ? "border-[#2563EB] bg-blue-50/60"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50",
                    ].join(" ")}
                  >
                    <div className="rounded-full bg-blue-50 p-3">
                      <UploadCloud className="h-6 w-6 text-[#2563EB]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Drag &amp; drop your file here
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        or <span className="font-medium text-[#2563EB]">browse</span> to
                        choose a file
                      </p>
                    </div>
                    <p className="text-[11px] text-gray-400">
                      PDF, JPG, PNG, or WEBP · up to 10 MB
                    </p>
                  </div>
                )}

                {error && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-[#EF4444] ring-1 ring-inset ring-red-100">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              {/* Footer actions */}
              {phase !== "success" && (
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={phase === "uploading"}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 ring-1 ring-inset ring-gray-200 transition-colors hover:bg-gray-50 disabled:opacity-40"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={!file || phase === "uploading"}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {phase === "uploading" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Uploading…
                      </>
                    ) : (
                      <>
                        <UploadCloud className="h-4 w-4" />
                        Upload
                      </>
                    )}
                  </button>
                </div>
              )}

              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) selectFile(f);
                  e.target.value = "";
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
