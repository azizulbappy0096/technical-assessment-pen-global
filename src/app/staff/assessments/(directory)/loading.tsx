import { Skeleton } from "@/components/ui/skeleton";
import {
  LoadingPage,
  HeadingSkeleton,
  FilterSkeleton,
  PagingSkeleton,
} from "@/components/ui/skeleton/layout";
import { TableSkeleton } from "@/components/ui/skeleton/table-skeleton";

export default function Loading() {
  return (
    <LoadingPage label="Loading assessment directory">
      <HeadingSkeleton action />
      <div className="rounded-lg border bg-card">
        <FilterSkeleton selectCount={2} />
        <div className="hidden md:block">
          <TableSkeleton columns={5} />
        </div>
        <div className="md:hidden">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-2 border-t p-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
        <PagingSkeleton />
      </div>
    </LoadingPage>
  );
}
