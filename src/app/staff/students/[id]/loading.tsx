import { Skeleton } from "@/components/ui/skeleton/skeleton";

export default function StudentRecordLoading() {
  return (
    <div className="space-y-6" aria-label="Loading student record" role="status">
      <div className="space-y-3">
        <Skeleton className="h-5 w-40" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <Skeleton className="h-12 w-72 max-w-full" />
            <Skeleton className="h-5 w-80 max-w-full" />
          </div>
          <Skeleton className="h-10 w-28" />
        </div>
        <Skeleton className="h-0.5 w-11" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(18rem,0.55fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-lg border bg-card">
          <div className="border-b p-5">
            <Skeleton className="h-6 w-36" />
          </div>
          <div className="space-y-5 p-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div className="grid grid-cols-[7rem_1fr] gap-2" key={index}>
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-36 max-w-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border bg-card">
          <div className="flex flex-wrap justify-between gap-3 border-b p-5">
            <div className="space-y-2">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
          <div className="space-y-6 p-5">
            <div className="grid gap-3 sm:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div className="space-y-2" key={index}>
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-6 w-28" />
                </div>
              ))}
            </div>
            <Skeleton className="h-2 w-full" />
          </div>
          <div className="border-t p-5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="mt-5 h-10 w-full" />
            <Skeleton className="mt-3 h-10 w-full" />
          </div>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <div className="space-y-2">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-5 w-64 max-w-full" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-2 p-5">
          <Skeleton className="h-10 w-full" />
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton className="h-14 w-full" key={index} />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading student record</span>
    </div>
  );
}
