import { Skeleton } from "@/components/ui/skeleton";
import {
  LoadingPage,
  HeadingSkeleton,
  MetricSkeletons,
  PanelSkeleton,
} from "@/components/ui/skeleton/layout";

export default function Loading() {
  return (
    <LoadingPage label="Loading student overview">
      <HeadingSkeleton />
      <Skeleton className="h-16 w-full" />
      <MetricSkeletons count={4} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <PanelSkeleton>
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-10 w-32" />
        </PanelSkeleton>
        <PanelSkeleton>
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-2 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </PanelSkeleton>
      </div>
      <div className="flex items-center justify-between rounded-lg border bg-card p-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-10 w-32" />
      </div>
    </LoadingPage>
  );
}
