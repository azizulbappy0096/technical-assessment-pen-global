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
    <LoadingPage label="Loading my marksheet">
      <HeadingSkeleton />
      <div className="space-y-2 rounded-lg border bg-card p-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-3/4" />
      </div>
      <ListSkeleton
        columns={5}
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
      <Skeleton className="h-12 w-full" />
    </LoadingPage>
  );
}
