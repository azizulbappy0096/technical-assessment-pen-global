import { RegistryTable } from "@/components/ui/registry";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LoadingPage,
  HeadingSkeleton,
  MetricSkeletons,
  FilterSkeleton,
  PagingSkeleton,
} from "@/components/ui/skeleton/layout";

export default function Loading() {
  return (
    <LoadingPage label="Loading submissions and grading">
      <HeadingSkeleton action breadcrumb />
      <MetricSkeletons count={4} />
      <RegistryTable
        title="Submissions & grading"
        toolbar={<FilterSkeleton />}
        detail={<Skeleton className="mt-2 h-4 w-48" />}
        action={<Skeleton className="h-10 w-36" />}
        columns={[
          "Student",
          "Submission",
          "Mark / 100",
          "Classification",
          "Results visibility",
          "Actions",
        ]}
        empty=""
        records={Array.from({ length: 3 }, (_, index) => ({
          key: String(index),
          cells: [
            <Skeleton key="student" className="h-7 w-32" />,
            <Skeleton key="file" className="h-5 w-24" />,
            <div key="grade" className="flex gap-1">
              <Skeleton className="h-10 w-20" />
              <Skeleton className="size-10" />
              <Skeleton className="size-10" />
            </div>,
            <Skeleton key="classification" className="h-5 w-16" />,
            <Skeleton key="visibility" className="h-5 w-20" />,
            <Skeleton key="action" className="h-5 w-12" />,
          ],
        }))}
        footer={<PagingSkeleton />}
      />
    </LoadingPage>
  );
}
