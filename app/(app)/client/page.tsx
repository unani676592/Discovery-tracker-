import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, FolderOpen } from "lucide-react";
import { createClient } from "@/lib/supabase";
import { StatusBadge } from "@/components/StatusBadge";
import { DocumentUpload } from "@/components/DocumentUpload";
import { AskAI } from "@/components/AskAI";
import { EmptyState } from "@/components/EmptyState";
import { CompletionCelebration } from "@/components/CompletionCelebration";
import { ChecklistSkeleton } from "@/components/Skeletons";
import type { Client, DocumentRequest, Matter } from "@/lib/types";

export const dynamic = "force-dynamic";

const CATEGORY_ORDER = ["Financial", "Property", "Children", "Personal", "Insurance"];

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function ClientPortalPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;

  // Shell renders instantly; the data-dependent checklist streams in.
  return (
    <Suspense fallback={<ChecklistSkeleton />}>
      <ClientChecklist id={id} />
    </Suspense>
  );
}

async function ClientChecklist({ id }: { id?: string }) {
  const supabase = createClient();

  const { data: clients } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: true });

  const clientList = (clients ?? []) as Client[];
  const client = clientList.find((c) => c.id === id) ?? clientList[0] ?? null;

  if (!client) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        No clients found. Run <code>supabase/schema.sql</code> then{" "}
        <code>supabase/seed.sql</code> in the Supabase SQL editor.
      </div>
    );
  }

  const { data: matterData } = await supabase
    .from("matters")
    .select("*")
    .eq("client_id", client.id)
    .limit(1)
    .maybeSingle();
  const matter = matterData as Matter | null;

  const { data: docsData } = matter
    ? await supabase
        .from("document_requests")
        .select("*")
        .eq("matter_id", matter.id)
        .order("created_at", { ascending: true })
    : { data: [] };
  const docs = (docsData ?? []) as DocumentRequest[];

  const approved = docs.filter((d) => d.status === "Approved").length;
  const total = docs.length;
  const pct = total === 0 ? 0 : Math.round((approved / total) * 100);

  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    items: docs.filter((d) => d.category === category),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-8">
      {/* Client switcher (no auth in this phase) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-gray-400">Viewing as:</span>
        {clientList.map((c) => (
          <Link
            key={c.id}
            href={`/client?id=${c.id}`}
            className={[
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              c.id === client.id
                ? "bg-[#2563EB] text-white"
                : "bg-white text-gray-600 ring-1 ring-inset ring-gray-200 hover:bg-gray-50",
            ].join(" ")}
          >
            {c.full_name}
          </Link>
        ))}
      </div>

      {/* Celebration when every requested document is approved */}
      {total > 0 && pct === 100 && (
        <CompletionCelebration clientName={client.full_name} total={total} />
      )}

      {/* Header card */}
      <header className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{client.full_name}</h1>
            <p className="mt-1 text-sm text-gray-500">
              {matter
                ? `${matter.case_type} · ${matter.matter_number} · v. ${matter.opposing_party}`
                : "No matter on file"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Discovery progress</p>
            <p className="text-2xl font-semibold text-gray-900">
              {approved}
              <span className="text-base font-normal text-gray-400"> / {total} approved</span>
            </p>
          </div>
        </div>
        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#22C55E] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-gray-400">{pct}% complete</p>
        </div>
      </header>

      {/* Checklist grouped by category */}
      {grouped.map(({ category, items }) => (
        <section key={category}>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
            {category}
          </h2>
          <div className="space-y-3">
            {items.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{doc.title}</p>
                    <StatusBadge status={doc.status} />
                  </div>
                  {doc.description && (
                    <p className="mt-1 text-sm text-gray-500">{doc.description}</p>
                  )}
                  {doc.reviewer_notes && (
                    <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 ring-1 ring-inset ring-amber-200">
                      {doc.reviewer_notes}
                    </p>
                  )}
                  {doc.status === "Missing" && doc.due_date && (
                    <p className="mt-1 text-xs text-gray-400">Due {formatDate(doc.due_date)}</p>
                  )}
                  {doc.uploaded_at && (
                    <p className="mt-1 text-xs text-gray-400">
                      Uploaded {formatDate(doc.uploaded_at)}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                  {doc.status === "Approved" ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#22C55E]">
                      <CheckCircle2 className="h-4 w-4" /> Approved
                    </span>
                  ) : (
                    <DocumentUpload doc={doc} />
                  )}
                  <AskAI doc={doc} />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {docs.length === 0 && (
        <EmptyState
          icon={FolderOpen}
          title="No documents requested yet"
          description="When your legal team requests documents, they'll appear here as a checklist to complete."
        />
      )}
    </div>
  );
}
