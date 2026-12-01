import { Skeleton } from "@/components/ui/skeleton";
import { LoadingPage, HeadingSkeleton, PanelSkeleton } from "@/components/ui/skeleton/layout";

export default function Loading() {
  return (
    <LoadingPage label="Loading assessment submission">
      <HeadingSkeleton breadcrumb />
      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="order-2 lg:order-1">
          <PanelSkeleton>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-10 w-32" />
          </PanelSkeleton>
        </div>
        <div className="order-1 lg:order-2">
          <PanelSkeleton>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-3/4" />
          </PanelSkeleton>
        </div>
      </div>
    </LoadingPage>
  );
}
