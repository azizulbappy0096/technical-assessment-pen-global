import { Skeleton } from "@/components/ui/skeleton/skeleton";
import { FilterSkeleton } from "@/components/ui/skeleton/layout";
import { TableSkeleton } from "@/components/ui/skeleton/table-skeleton";

export default function StudentsLoading() {
  return (
    <div role="status" aria-label="Loading students" className="space-y-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl sm:text-5xl">Students</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Find student records and manage enrolment.
          </p>
          <div aria-hidden="true" className="mt-5 h-0.5 w-11 bg-ring" />
        </div>
        <Skeleton className="hidden h-11 w-32 sm:block" />
      </header>
      <div className="overflow-hidden rounded-lg border bg-card">
        <FilterSkeleton selectCount={2} />
        <div className="hidden md:block">
          <TableSkeleton columns={6} />
        </div>
        <div className="md:hidden">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-2 border-t p-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>
        <div className="border-t p-4">
          <Skeleton className="h-4 w-36" />
        </div>
      </div>
    </div>
  );
}
