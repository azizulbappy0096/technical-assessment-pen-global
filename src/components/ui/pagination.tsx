import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { queryHref } from "@/lib/query-params";

export function Pagination({
  limit,
  offset,
  total,
  itemName,
  pathname,
  filters,
}: {
  limit: number;
  offset: number;
  total: number;
  itemName: string;
  pathname: string;
  filters: Record<string, string>;
}) {
  if (total === 0) return null;
  const page = Math.floor(offset / limit) + 1;
  const pageCount = Math.ceil(total / limit);
  const hrefForPage = (target: number) =>
    queryHref(pathname, filters, { page: target === 1 ? undefined : target });
  const first = offset + 1;
  const last = Math.min(offset + limit, total);
  const linkClass =
    "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring hover:bg-muted";
  const disabledClass =
    "inline-flex min-h-11 items-center gap-1 rounded-md border bg-muted/50 px-3 text-sm text-muted-foreground";

  return (
    <nav
      aria-label={`${itemName} pages`}
      className="flex flex-col gap-3 border-t px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-muted-foreground">
        Showing {first}&ndash;{last} of {total} {itemName}
      </p>
      <div className="flex items-center justify-between gap-2 sm:justify-end">
        {page > 1 ? (
          <Link className={linkClass} href={hrefForPage(page - 1)}>
            <ChevronLeft aria-hidden="true" className="size-4" /> Previous
          </Link>
        ) : (
          <span className={disabledClass}>
            <ChevronLeft aria-hidden="true" className="size-4" /> Previous
          </span>
        )}
        <span className="text-xs font-semibold sm:hidden">
          Page {page} of {pageCount}
        </span>
        <div className="hidden gap-1 sm:flex">
          {Array.from(
            new Set(
              [1, page - 1, page, page + 1, pageCount].filter(
                (candidate) => candidate >= 1 && candidate <= pageCount,
              ),
            ),
          )
            .sort((a, b) => a - b)
            .map((candidate) => (
              <Link
                key={candidate}
                href={hrefForPage(candidate)}
                aria-current={candidate === page ? "page" : undefined}
                aria-label={`Page ${candidate}`}
                className={`${linkClass} ${candidate === page ? "border-primary bg-secondary text-primary" : ""}`}
              >
                {candidate}
              </Link>
            ))}
        </div>
        {page < pageCount ? (
          <Link className={linkClass} href={hrefForPage(page + 1)}>
            Next <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        ) : (
          <span className={disabledClass}>
            Next <ChevronRight aria-hidden="true" className="size-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
