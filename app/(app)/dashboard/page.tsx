import { Suspense } from "react";
import Link from "next/link";
import {
  FileWarning,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  BellRing,
  Inbox,
  FolderOpen,
} from "lucide-react";
import { createClient } from "@/lib/supabase";
import { StatusBadge } from "@/components/StatusBadge";
import { ReviewActions } from "@/components/ReviewActions";
import { GenerateReminder } from "@/components/GenerateReminder";
import { EmptyState } from "@/components/EmptyState";
import {
  MetricsSkeleton,
  TableSkeleton,
  ActivitySkeleton,
  MattersSkeleton,
} from "@/components/Skeletons";
import {
  type Activity,
  type DocumentRequest,
  type DocumentStatus,
  type Reminder,
} from "@/lib/types";

export const dynamic = "force-dynamic";

const OUTSTANDING_STATUSES = new Set<DocumentStatus>(["Missing", "Needs Fix", "Rejected"]);

type Row = DocumentRequest & {
  matters: {
    matter_number: string;
    opposing_party: string | null;
    client_id: string;
    clients: { full_name: string } | null;
  } | null;
};

type ActivityRow = Activity & {
  matters: { clients: { full_name: string } | null } | null;
};

type MatterRow = {
  id: string;
  matter_number: string;
  opposing_party: string | null;
  client_id: string;
  clients: { full_name: string } | null;
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const SUMMARY: {
  key: string;
  label: string;
  icon: typeof FileWarning;
  match: (s: DocumentStatus) => boolean;
  accent: string;
}[] = [
  { key: "missing", label: "Missing", icon: FileWarning, match: (s) => s === "Missing", accent: "text-gray-500" },
  { key: "review", label: "Awaiting review", icon: Clock3, match: (s) => s === "Uploaded", accent: "text-[#2563EB]" },
  {
    key: "attention",
    label: "Needs fix / rejected",
    icon: AlertTriangle,
    match: (s) => s === "Needs Fix" || s === "Rejected",
    accent: "text-[#F59E0B]",
  },
  { key: "approved", label: "Approved", icon: CheckCircle2, match: (s) => s === "Approved", accent: "text-[#22C55E]" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Static shell — renders instantly; data sections stream in below */}
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">Paralegal Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review discovery documents across all active divorce matters.
        </p>
      </header>

      <Suspense fallback={<MetricsSkeleton />}>
        <DashboardMetrics />
      </Suspense>

      {/* Matters & reminders — AI reminder control first after the summary */}
      <Suspense fallback={<MattersSkeleton />}>
        <MattersReminders />
      </Suspense>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Suspense fallback={<TableSkeleton />}>
          <DocumentsTable />
        </Suspense>
        <Suspense fallback={<ActivitySkeleton />}>
          <ActivityFeed />
        </Suspense>
      </div>
    </div>
  );
}

async function DashboardMetrics() {
  const supabase = createClient();
  const { data } = await supabase.from("document_requests").select("status");
  const rows = (data ?? []) as { status: DocumentStatus }[];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {SUMMARY.map(({ key, label, icon: Icon, match, accent }) => {
        const value = rows.filter((r) => match(r.status)).length;
        return (
          <div key={key} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{label}</p>
              <Icon className={`h-5 w-5 ${accent}`} />
            </div>
            <p className="mt-3 text-3xl font-semibold text-gray-900">{value}</p>
          </div>
        );
      })}
    </section>
  );
}

async function DocumentsTable() {
  const supabase = createClient();
  const { data } = await supabase
    .from("document_requests")
    .select(
      "*, matters:matter_id(matter_number, opposing_party, client_id, clients:client_id(full_name))",
    )
    .order("created_at", { ascending: true });
  const rows = (data ?? []) as Row[];

  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm xl:col-span-2">
      <div className="border-b border-gray-200 px-5 py-4">
        <h2 className="text-sm font-semibold text-gray-900">Document requests</h2>
      </div>
      {rows.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={Inbox}
            title="No document requests yet"
            description="Requests appear here once matters are seeded or created."
          />
        </div>
      ) : (
        <>
          {/* Desktop: table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-400">
                  <th className="px-5 py-3 font-medium">Client / Matter</th>
                  <th className="px-5 py-3 font-medium">Document</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Due</th>
                  <th className="px-5 py-3 font-medium text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-4 align-top">
                      <Link
                        href={`/client?id=${row.matters?.client_id ?? ""}`}
                        className="font-medium text-gray-900 hover:text-[#2563EB]"
                      >
                        {row.matters?.clients?.full_name ?? "Unknown"}
                      </Link>
                      <p className="mt-0.5 text-xs text-gray-400">{row.matters?.matter_number}</p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <p className="font-medium text-gray-800">{row.title}</p>
                      <p className="mt-0.5 text-xs text-gray-400">{row.category}</p>
                      {row.reviewer_notes && (
                        <p className="mt-1 text-xs text-amber-600">{row.reviewer_notes}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-5 py-4 align-top text-gray-500">{formatDate(row.due_date)}</td>
                    <td className="px-5 py-4 align-top">
                      <ReviewActions documentId={row.id} status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: cards (table collapses, no horizontal scroll) */}
          <ul className="divide-y divide-gray-100 lg:hidden">
            {rows.map((row) => (
              <li key={row.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/client?id=${row.matters?.client_id ?? ""}`}
                      className="font-medium text-gray-900"
                    >
                      {row.matters?.clients?.full_name ?? "Unknown"}
                    </Link>
                    <p className="mt-0.5 text-xs text-gray-400">{row.matters?.matter_number}</p>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
                <p className="mt-2 text-sm font-medium text-gray-800">{row.title}</p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {row.category} · Due {formatDate(row.due_date)}
                </p>
                {row.reviewer_notes && (
                  <p className="mt-1 text-xs text-amber-600">{row.reviewer_notes}</p>
                )}
                <div className="mt-3">
                  <ReviewActions documentId={row.id} status={row.status} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

async function ActivityFeed() {
  const supabase = createClient();
  const { data } = await supabase
    .from("activities")
    .select("*, matters:matter_id(clients:client_id(full_name))")
    .order("created_at", { ascending: false })
    .limit(8);
  const feed = (data ?? []) as ActivityRow[];

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-gray-900">Recent activity</h2>
      <ol className="mt-4 space-y-4">
        {feed.map((a) => (
          <li key={a.id} className="flex gap-3">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gray-300" />
            <div className="min-w-0">
              <p className="text-sm text-gray-700">{a.detail ?? a.action}</p>
              <p className="text-xs text-gray-400">
                {a.matters?.clients?.full_name ?? "—"} · {formatDate(a.created_at)}
              </p>
            </div>
          </li>
        ))}
        {feed.length === 0 && (
          <li className="flex flex-col items-center gap-2 py-6 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-400">
              <Clock3 className="h-5 w-5" aria-hidden />
            </span>
            <p className="text-sm font-medium text-gray-900">No activity yet</p>
            <p className="text-xs text-gray-500">Uploads, reviews, and reminders show up here.</p>
          </li>
        )}
      </ol>
    </section>
  );
}

async function MattersReminders() {
  const supabase = createClient();
  // Independent queries for this section run in parallel.
  const [{ data: matters }, { data: reminders }, { data: docs }] = await Promise.all([
    supabase
      .from("matters")
      .select("id, matter_number, opposing_party, client_id, clients:client_id(full_name)")
      .order("created_at", { ascending: true }),
    supabase
      .from("reminders")
      .select("*")
      .not("matter_id", "is", null)
      .order("created_at", { ascending: false }),
    supabase.from("document_requests").select("matter_id, status, due_date"),
  ]);

  const matterList = (matters ?? []) as unknown as MatterRow[];
  const reminderList = (reminders ?? []) as Reminder[];
  const docRows = (docs ?? []) as { matter_id: string; status: DocumentStatus; due_date: string | null }[];

  const matterCards = matterList.map((m) => {
    const outstanding = docRows.filter(
      (r) => r.matter_id === m.id && OUTSTANDING_STATUSES.has(r.status),
    );
    const earliestDue =
      outstanding
        .map((d) => d.due_date)
        .filter((d): d is string => Boolean(d))
        .sort()[0] ?? null;
    return {
      matter: m,
      outstandingCount: outstanding.length,
      deadline: earliestDue,
      reminders: reminderList.filter((r) => r.matter_id === m.id),
    };
  });

  return (
    <section>
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-gray-900">Matters &amp; reminders</h2>
        <p className="mt-0.5 text-xs text-gray-500">
          Draft an AI reminder for a client with outstanding documents.
        </p>
      </div>
      {matterCards.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No matters yet"
          description="Once matters are added, you can draft AI reminders for clients with outstanding documents."
        />
      ) : (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {matterCards.map(({ matter, outstandingCount, deadline, reminders }) => (
          <div
            key={matter.id}
            className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  href={`/client?id=${matter.client_id}`}
                  className="font-medium text-gray-900 hover:text-[#2563EB]"
                >
                  {matter.clients?.full_name ?? "Unknown"}
                </Link>
                <p className="mt-0.5 text-xs text-gray-400">
                  {matter.matter_number}
                  {matter.opposing_party ? ` · v. ${matter.opposing_party}` : ""}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {outstandingCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {outstandingCount} outstanding
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-200">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      All caught up
                    </span>
                  )}
                  {deadline && (
                    <span className="text-xs text-gray-400">Due {formatDate(deadline)}</span>
                  )}
                </div>
              </div>
              <div className="shrink-0">
                <GenerateReminder
                  matterId={matter.id}
                  clientName={matter.clients?.full_name ?? "the client"}
                  outstandingCount={outstandingCount}
                  deadline={deadline ? formatDate(deadline) : null}
                />
              </div>
            </div>

            {reminders.length === 0 ? (
              <p className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-400">
                No reminders yet.
              </p>
            ) : (
              <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Saved reminders
                </p>
                {reminders.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-lg bg-[#FAFAFA] p-3 ring-1 ring-inset ring-gray-100"
                  >
                    <p className="whitespace-pre-wrap text-sm text-gray-700">{r.message}</p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-400">
                      <BellRing className="h-3 w-3" /> Draft · not sent · {formatDate(r.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      )}
    </section>
  );
}
