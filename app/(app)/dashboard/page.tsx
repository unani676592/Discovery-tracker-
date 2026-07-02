import Link from "next/link";
import {
  FileWarning,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase";
import { StatusBadge } from "@/components/StatusBadge";
import { ReviewActions } from "@/components/ReviewActions";
import {
  DOCUMENT_STATUSES,
  type Activity,
  type DocumentRequest,
  type DocumentStatus,
} from "@/lib/types";

export const dynamic = "force-dynamic";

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
  {
    key: "missing",
    label: "Missing",
    icon: FileWarning,
    match: (s) => s === "Missing",
    accent: "text-gray-500",
  },
  {
    key: "review",
    label: "Awaiting review",
    icon: Clock3,
    match: (s) => s === "Uploaded",
    accent: "text-[#2563EB]",
  },
  {
    key: "attention",
    label: "Needs fix / rejected",
    icon: AlertTriangle,
    match: (s) => s === "Needs Fix" || s === "Rejected",
    accent: "text-[#F59E0B]",
  },
  {
    key: "approved",
    label: "Approved",
    icon: CheckCircle2,
    match: (s) => s === "Approved",
    accent: "text-[#22C55E]",
  },
];

export default async function DashboardPage() {
  const supabase = createClient();

  const [{ data: docs }, { data: activities }] = await Promise.all([
    supabase
      .from("document_requests")
      .select(
        "*, matters:matter_id(matter_number, opposing_party, client_id, clients:client_id(full_name))",
      )
      .order("created_at", { ascending: true }),
    supabase
      .from("activities")
      .select("*, matters:matter_id(clients:client_id(full_name))")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const rows = (docs ?? []) as Row[];
  const feed = (activities ?? []) as ActivityRow[];

  const counts = Object.fromEntries(
    DOCUMENT_STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length]),
  ) as Record<DocumentStatus, number>;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Paralegal Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Review discovery documents across all active divorce matters.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-500 ring-1 ring-inset ring-gray-200">
          {rows.length} document requests
        </span>
      </header>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUMMARY.map(({ key, label, icon: Icon, match, accent }) => {
          const value = rows.filter((r) => match(r.status)).length;
          return (
            <div
              key={key}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{label}</p>
                <Icon className={`h-5 w-5 ${accent}`} />
              </div>
              <p className="mt-3 text-3xl font-semibold text-gray-900">{value}</p>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Documents table */}
        <section className="xl:col-span-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-gray-900">Document requests</h2>
          </div>
          <div className="overflow-x-auto">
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
                      <p className="mt-0.5 text-xs text-gray-400">
                        {row.matters?.matter_number}
                      </p>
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
                    <td className="px-5 py-4 align-top text-gray-500">
                      {formatDate(row.due_date)}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <ReviewActions documentId={row.id} status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Activity feed */}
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
              <li className="text-sm text-gray-400">No activity yet.</li>
            )}
          </ol>
        </section>
      </div>

      <p className="flex items-center gap-1 text-xs text-gray-400">
        Approved {counts.Approved} · Uploaded {counts.Uploaded} · Missing {counts.Missing}
        <ArrowUpRight className="h-3 w-3" />
      </p>
    </div>
  );
}
