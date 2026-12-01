import {
  LoadingPage,
  HeadingSkeleton,
  FilterSkeleton,
  ListSkeleton,
  PagingSkeleton,
} from "@/components/ui/skeleton/layout";

export default function Loading() {
  return (
    <LoadingPage label="Loading student results">
      <HeadingSkeleton />
      <ListSkeleton toolbar={<FilterSkeleton />} columns={6}>
        <PagingSkeleton />
      </ListSkeleton>
    </LoadingPage>
  );
}
