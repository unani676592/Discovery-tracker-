import {
  MetricsSkeleton,
  MattersSkeleton,
  TableSkeleton,
  ActivitySkeleton,
} from "@/components/Skeletons";

export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      <div>
        <div className="h-7 w-56 animate-pulse rounded bg-gray-100" />
        <div className="mt-2 h-4 w-80 animate-pulse rounded bg-gray-100" />
      </div>
      <MetricsSkeleton />
      <MattersSkeleton />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <TableSkeleton />
        <ActivitySkeleton />
      </div>
    </div>
  );
}
