import { Skeleton } from "@/components/ui/skeleton";
import {
  LoadingPage,
  HeadingSkeleton,
  FilterSkeleton,
  ListSkeleton,
  PagingSkeleton,
} from "@/components/ui/skeleton/layout";

export default function Loading() {
  return (
    <LoadingPage label="Loading my assessments">
      <HeadingSkeleton />
      <div className="space-y-3 rounded-lg border-l-4 bg-accent p-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-2/3" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-10 w-32" />
      </div>
      <ListSkeleton
        columns={4}
        toolbar={
          <>
            <div className="border-b p-4">
              <Skeleton className="h-5 w-36" />
            </div>
            <FilterSkeleton selectCount={0} />
          </>
        }
      >
        <PagingSkeleton />
      </ListSkeleton>
    </LoadingPage>
  );
}
