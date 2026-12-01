import {
  LoadingPage,
  HeadingSkeleton,
  MetricSkeletons,
  PanelSkeleton,
} from "@/components/ui/skeleton/layout";
import { TableSkeleton } from "@/components/ui/skeleton/table-skeleton";

export default function Loading() {
  return (
    <LoadingPage label="Loading registry overview">
      <HeadingSkeleton action />
      <MetricSkeletons count={3} />
      <PanelSkeleton>
        <TableSkeleton columns={5} />
      </PanelSkeleton>
      <PanelSkeleton>
        <TableSkeleton columns={4} />
      </PanelSkeleton>
    </LoadingPage>
  );
}
