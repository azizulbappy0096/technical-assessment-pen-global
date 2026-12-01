import { Metrics, PageHeading, RecordAction, RegistryTable } from "@/components/ui/registry";
import { formatCalendarDate, formatCurrency } from "@/lib/formatters";
import Link from "next/link";

import { DirectoryFilters } from "@/components/search/directory-filters";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { getFeeLedger } from "@/features/staff/fees/fee-ledger";
import { readFilters, type PageQuery } from "@/lib/query-params";

export default async function FeesPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const { search, status, page } = readFilters(await searchParams);
  const { ledgerEntries, totals } = await getFeeLedger(search, status, page);

  return (
    <div className="space-y-5">
      <PageHeading
        title="Fees & payments"
        detail="Review balances and open a student ledger to record a payment."
      />
      <Metrics
        items={[
          {
            label: "Assigned fees",
            value: formatCurrency(totals.amount),
            detail: "Across students with assigned fees",
          },
          { label: "Payments recorded", value: formatCurrency(totals.paid), detail: "To date" },
          {
            label: "Outstanding",
            value: formatCurrency(totals.outstanding),
            detail:
              totals.overdueCount +
              " overdue " +
              (totals.overdueCount === 1 ? "balance" : "balances"),
          },
        ]}
      />
      <RegistryTable
        hideTitle
        toolbar={
          <DirectoryFilters
            path="/staff/fees"
            filters={{ search, status }}
            selects={[
              {
                name: "status",
                label: "All balances",
                options: ["Overdue", "Paid", "Outstanding"].map((label) => ({
                  value: label,
                  label,
                })),
              },
            ]}
          />
        }
        title="Fee ledger"
        columns={["Student", "Assigned fee", "Paid", "Outstanding", "Due date", "Status", "Ledger"]}
        empty="No fees match your filters."
        records={ledgerEntries.items.map((entry) => ({
          key: entry.id,
          cells: [
            <span key="student">
              <Link
                className="font-semibold hover:underline"
                href={"/staff/students/" + entry.id + "#tuition-fees"}
              >
                {entry.name}
              </Link>
              <small className="block">{entry.studentNumber}</small>
            </span>,
            formatCurrency(entry.amount ?? 0),
            formatCurrency(entry.paid),
            formatCurrency(entry.outstanding ?? 0),
            entry.dueDate && formatCalendarDate(entry.dueDate),
            <StatusBadge key="status">{entry.status}</StatusBadge>,
            <RecordAction
              key="view"
              href={"/staff/students/" + entry.id + "#tuition-fees"}
              name={entry.name}
              label="View ledger"
            />,
          ],
        }))}
        footer={
          <Pagination
            {...ledgerEntries.paging}
            itemName="assigned fees"
            pathname="/staff/fees"
            filters={{ search, status }}
          />
        }
      />
    </div>
  );
}
