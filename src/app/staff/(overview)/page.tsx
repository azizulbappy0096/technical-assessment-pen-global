import { Metrics, PageHeading, RecordAction } from "@/components/ui/registry";
import { buttonVariants } from "@/components/ui/button";
import { formatCalendarDate, formatCurrency } from "@/lib/formatters";
import Link from "next/link";

import { LocalDateTime } from "@/components/ui/local-date-time";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableCell, TableHead } from "@/components/ui/table";
import { getStaffDashboard } from "@/features/staff/dashboard/registry-overview";

export default async function StaffPage() {
  const dashboard = await getStaffDashboard();

  return (
    <div className="space-y-5">
      <PageHeading
        title="Registry overview"
        detail={<LocalDateTime value={dashboard.now.toISOString()} dateOnly />}
        action={
          <Link href="/staff/students/new" className={buttonVariants()}>
            Enrol student
          </Link>
        }
      />
      <Metrics
        items={[
          {
            label: "Enrolled students",
            value: dashboard.enrolledCount,
            detail: dashboard.year
              ? "Academic year " + dashboard.year.label
              : "No current academic year",
          },
          {
            label: "Overdue balances",
            value: dashboard.overdueCount,
            detail: formatCurrency(dashboard.overdueAmount) + " outstanding",
          },
          {
            label: "Upcoming assessments",
            value: dashboard.upcomingCount,
            detail: "Across all programmes",
          },
        ]}
      />

      <section
        aria-labelledby="overdue-heading"
        className="overflow-hidden rounded-lg border bg-card"
      >
        <div className="px-5 py-4">
          <h2 id="overdue-heading" className="text-lg font-semibold">
            <Link href="/staff/fees?status=Overdue" className="hover:underline">
              Overdue balances
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground">
            Outstanding fees past their due date, based on the Registry date in Dhaka
          </p>
        </div>
        {dashboard.overdueBalances.length ? (
          <div className="overflow-x-auto">
            <Table>
              <thead>
                <tr>
                  <TableHead>Student</TableHead>
                  <TableHead>Due date</TableHead>
                  <TableHead>Outstanding</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </tr>
              </thead>
              <tbody>
                {dashboard.overdueBalances.map((balance) => (
                  <tr key={balance.id}>
                    <TableCell className="min-w-52">
                      <span className="block font-semibold">
                        <Link
                          className="underline"
                          href={"/staff/students/" + balance.id + "#tuition-fees"}
                        >
                          {balance.name}
                        </Link>
                      </span>
                      <span className="text-xs text-muted-foreground">{balance.studentNumber}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <time dateTime={balance.dueDate.toISOString().slice(0, 10)}>
                        {formatCalendarDate(balance.dueDate)}
                      </time>
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums">
                      {formatCurrency(balance.outstanding)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge>Overdue</StatusBadge>
                    </TableCell>
                    <TableCell>
                      <RecordAction
                        href={"/staff/students/" + balance.id + "#tuition-fees"}
                        name={balance.name}
                        label="View ledger"
                      />
                    </TableCell>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        ) : (
          <p className="border-t px-5 py-7 text-sm text-muted-foreground">No overdue balances.</p>
        )}
        {dashboard.overdueCount > dashboard.overdueBalances.length && (
          <p className="border-t px-5 py-3 text-xs text-muted-foreground">
            Showing the first {dashboard.overdueBalances.length} of {dashboard.overdueCount}{" "}
            balances.
          </p>
        )}
      </section>

      <section
        aria-labelledby="deadlines-heading"
        className="overflow-hidden rounded-lg border bg-card"
      >
        <div className="px-5 py-4">
          <h2 id="deadlines-heading" className="text-lg font-semibold">
            Upcoming deadlines
          </h2>
        </div>
        {dashboard.upcoming.length ? (
          <div className="overflow-x-auto">
            <Table>
              <thead>
                <tr>
                  <TableHead>Assessment</TableHead>
                  <TableHead>Deadline</TableHead>
                  <TableHead>Submission window</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </tr>
              </thead>
              <tbody>
                {dashboard.upcoming.map((assessment) => (
                  <tr key={assessment.id}>
                    <TableCell className="min-w-56">
                      <span className="block font-semibold">
                        <Link className="underline" href={"#"}>
                          {assessment.title}
                        </Link>
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {assessment.module.code} · {assessment.module.programme.name}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <LocalDateTime value={assessment.deadline.toISOString()} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge>Open</StatusBadge>
                    </TableCell>
                    <TableCell>
                      <RecordAction href={"#"} name={assessment.title} label="Open" />
                    </TableCell>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        ) : (
          <p className="border-t px-5 py-7 text-sm text-muted-foreground">No upcoming deadlines.</p>
        )}
        {dashboard.upcomingCount > dashboard.upcoming.length && (
          <p className="border-t px-5 py-3 text-xs text-muted-foreground">
            Showing the next {dashboard.upcoming.length} of {dashboard.upcomingCount} assessments.
          </p>
        )}
      </section>
    </div>
  );
}
