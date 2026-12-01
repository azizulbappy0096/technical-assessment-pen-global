import {
  LoadingPage,
  HeadingSkeleton,
  MetricSkeletons,
  FilterSkeleton,
  ListSkeleton,
  PagingSkeleton,
} from "@/components/ui/skeleton/layout";

export default function Loading() {
  return (
    <LoadingPage label="Loading fee ledger">
      <HeadingSkeleton />
      <MetricSkeletons count={3} />
      <ListSkeleton toolbar={<FilterSkeleton />} columns={7}>
        <PagingSkeleton />
      </ListSkeleton>
    </LoadingPage>
  );
}
