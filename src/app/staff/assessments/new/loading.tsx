import { Skeleton } from "@/components/ui/skeleton";
import {
  LoadingPage,
  HeadingSkeleton,
  PanelSkeleton,
  FieldSkeletons,
} from "@/components/ui/skeleton/layout";

export default function Loading() {
  return (
    <LoadingPage label="Loading assessment creation">
      <HeadingSkeleton breadcrumb />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(18rem,1fr)]">
        <PanelSkeleton>
          <FieldSkeletons count={5} wideFirst />
          <div className="flex justify-end gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </PanelSkeleton>
        <PanelSkeleton>
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-10 w-32" />
        </PanelSkeleton>
      </div>
    </LoadingPage>
  );
}
