import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { Card } from "./card";
import { Table, TableHead, TableCell } from "./table";

export function RecordAction({
  href,
  name,
  label = "View",
}: {
  href: string;
  name: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label + " " + name}
      className="inline-flex min-h-10 items-center font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
    >
      {label}
      <ChevronRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

export function PageHeading({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">{title}</h1>
        {detail && <p className="mt-2 text-sm text-muted-foreground">{detail}</p>}
        <div aria-hidden="true" className="mt-5 h-0.5 w-11 bg-ring" />
      </div>
      {action}
    </header>
  );
}

export function PaymentProgress({ percent }: { percent: number }) {
  return (
    <div
      role="progressbar"
      aria-label="Payment progress"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-muted"
    >
      <div className="h-full rounded-full bg-emerald-700" style={{ width: percent + "%" }} />
    </div>
  );
}

export function Metrics({
  items,
}: {
  items: { label: string; value: ReactNode; detail?: ReactNode }[];
}) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
      {items.map(({ label, value, detail }) => (
        <Card key={label} className="gap-2 px-5 py-4 first:border-t-2 first:border-t-ring">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="font-heading text-2xl tabular-nums">{value}</dd>
          {detail && <dd className="text-xs text-muted-foreground">{detail}</dd>}
        </Card>
      ))}
    </dl>
  );
}

export function RegistryTable({
  title,
  columns,
  records,
  empty,
  footer,
  toolbar,
  hideTitle = false,
  detail,
  action,
}: {
  title: string;
  columns: string[];
  records: { key: string; cells: ReactNode[] }[];
  empty: string;
  footer?: ReactNode;
  toolbar?: ReactNode;
  hideTitle?: boolean;
  detail?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-lg border bg-card">
      <header
        className={
          hideTitle
            ? "sr-only"
            : "flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
        }
      >
        <div>
          <h2 className="font-semibold">{title}</h2>
          {detail && <p className="mt-1 text-sm text-muted-foreground">{detail}</p>}
        </div>
        {action}
      </header>
      {toolbar}
      {records.length ? (
        <div className="overflow-x-auto">
          <Table>
            <thead className="sr-only md:not-sr-only">
              <tr>
                {columns.map((label) => (
                  <TableHead key={label}>{label}</TableHead>
                ))}
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {records.map((record) => (
                <tr
                  key={record.key}
                  className="block border-t px-4 py-3 md:table-row md:border-0 md:p-0"
                >
                  {record.cells.map((cell, columnIndex) => (
                    <TableCell
                      key={columns[columnIndex]}
                      className="flex flex-wrap items-baseline justify-between gap-x-3 border-0 px-0 py-1 md:table-cell md:border-t md:px-5 md:py-4"
                    >
                      <span aria-hidden="true" className="text-muted-foreground md:hidden">
                        {columns[columnIndex]}
                      </span>
                      <div className="min-w-0 wrap-break-word">{cell}</div>
                    </TableCell>
                  ))}
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : (
        <p className="border-t px-5 py-6 text-sm text-muted-foreground">{empty}</p>
      )}
      {footer}
    </section>
  );
}
