import type { ReactNode } from "react";

import { Skeleton } from "./skeleton";
import { TableSkeleton } from "./table-skeleton";

export function LoadingPage({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" aria-label={label} className="space-y-5">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-5">
        {children}
      </div>
    </div>
  );
}

export function HeadingSkeleton({
  action = false,
  breadcrumb = false,
}: {
  action?: boolean;
  breadcrumb?: boolean;
}) {
  return (
    <header className="space-y-3">
      {breadcrumb && <Skeleton className="h-4 w-32" />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-sm space-y-2">
          <Skeleton className="h-11 w-3/4" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        {action && <Skeleton className="h-11 w-32" />}
      </div>
      <Skeleton className="h-0.5 w-11" />
    </header>
  );
}

export function MetricSkeletons({ count }: { count: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="space-y-3 rounded-lg border bg-card px-5 py-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-3/4" />
        </div>
      ))}
    </div>
  );
}

export function FilterSkeleton({ selectCount = 1 }: { selectCount?: number }) {
  return (
    <div className="flex flex-wrap gap-2.5 p-4">
      <Skeleton className="h-11 w-full sm:max-w-80" />
      {Array.from({ length: selectCount }, (_, index) => (
        <Skeleton key={index} className="h-11 w-32" />
      ))}
      <Skeleton className="h-10 w-24" />
    </div>
  );
}

export function PanelSkeleton({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border bg-card">
      <div className="p-4">
        <Skeleton className="h-5 w-32" />
      </div>
      <div className="space-y-4 border-t p-4">{children}</div>
    </div>
  );
}

export function FieldSkeletons({
  count,
  wideFirst = false,
}: {
  count: number;
  wideFirst?: boolean;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }, (_, index) => (
        <div
          className={wideFirst && index === 0 ? "space-y-2 sm:col-span-2" : "space-y-2"}
          key={index}
        >
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({
  columns,
  children,
  toolbar,
}: {
  columns: number;
  children?: ReactNode;
  toolbar?: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      {toolbar ?? (
        <div className="p-4">
          <Skeleton className="h-5 w-32" />
        </div>
      )}
      <div className="hidden md:block">
        <TableSkeleton columns={columns} />
      </div>
      <div className="md:hidden">
        {Array.from({ length: 3 }, (_, index) => (
          <div className="space-y-2 border-t p-4" key={index}>
            {Array.from({ length: columns }, (_, line) => (
              <Skeleton className="h-4 w-2/3" key={line} />
            ))}
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}

export function PagingSkeleton() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-10 w-48" />
    </div>
  );
}
