import { buttonVariants } from "@/components/ui/button";
import { gradeClassification } from "@/lib/classification";
import { registryToday, formatCurrency, formatCalendarDate } from "@/lib/formatters";
import { LocalDateTime } from "@/components/ui/local-date-time";
import Link from "next/link";

import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/components/ui/card";
import { Metrics, PageHeading, PaymentProgress } from "@/components/ui/registry";
import { StatusBadge } from "@/components/ui/status-badge";
import { getStudentProfile } from "@/features/student";
import { getStudentAssessments } from "@/features/student/assessments/student-assessments";
import { getFeeAccount } from "@/features/student/dashboard/fee-account";
import { getPublishedGradeSummary } from "@/features/student/results/published-grades";
import { ChevronRight } from "lucide-react";

export default async function StudentPage() {
  const [student, { pendingCount, next }, fee, { average, count: gradeCount }] = await Promise.all([
    getStudentProfile(),
    getStudentAssessments(),
    getFeeAccount(),
    getPublishedGradeSummary(),
  ]);

  if (!student)
    return (
      <Alert>
        <AlertDescription>
          Your student profile is unavailable. Contact the Registry team.
        </AlertDescription>
      </Alert>
    );

  const percent = fee?.amount.gt(0) ? fee.paid.div(fee.amount).times(100).round().toNumber() : 0;

  const overdue = !!fee && fee.outstanding.gt(0) && fee.dueDate < registryToday();

  return (
    <div className="space-y-5">
      <PageHeading
        title={"Welcome, " + student.user.name}
        detail={
          <>
            <StatusBadge>{student.status}</StatusBadge> {student.programme.name} ·{" "}
            {student.academicYear.label}
          </>
        }
      />
      {fee && overdue && (
        <Alert variant="destructive">
          <AlertTitle>Tuition payment overdue</AlertTitle>
          <AlertDescription>
            {formatCurrency(fee.outstanding)} was due on {formatCalendarDate(fee.dueDate)}. Contact
            the Registry if you have a question about your balance.
          </AlertDescription>
        </Alert>
      )}
      <Metrics
        items={[
          {
            label: "Student ID",
            value: <span className="font-mono text-lg">{student.studentNumber}</span>,
            detail: "Academic year " + student.academicYear.label,
          },
          {
            label: "Outstanding fees",
            value: fee ? formatCurrency(fee.outstanding) : "Unassigned",
            detail: fee && "Due " + formatCalendarDate(fee.dueDate),
          },
          { label: "To submit", value: pendingCount, detail: "Assessments awaiting a file" },
          {
            label: "Published average",
            value: average === null ? "—" : average.toFixed(1) + "%",
            detail:
              average === null
                ? "No published marks"
                : gradeClassification(average) + " · " + gradeCount + " recorded marks",
          },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Upcoming work</CardTitle>
            <CardAction>
              <Link
                className="font-semibold text-primary hover:underline flex items-center gap-1"
                href="/student/assessments"
              >
                <span>View all assessments</span> <ChevronRight size={12} />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-4">
            {next ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      className="font-semibold hover:underline"
                      href={"/student/assessments/" + next.id}
                    >
                      {next.title}
                    </Link>
                    <p className="text-muted-foreground">
                      {next.module.code} · Due <LocalDateTime value={next.deadline.toISOString()} />
                    </p>
                  </div>
                  <StatusBadge>Not submitted</StatusBadge>
                </div>
                <Link className={buttonVariants()} href={"/student/assessments/" + next.id}>
                  Open assessment
                </Link>
              </>
            ) : (
              <p>No upcoming work awaiting a file.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Fee account</CardTitle>
            {fee && (
              <CardAction>
                <StatusBadge>
                  {overdue ? "Overdue" : fee.outstanding.gt(0) ? "Outstanding" : "Paid"}
                </StatusBadge>
              </CardAction>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {fee ? (
              <>
                <div>
                  <div className="mb-2 flex flex-wrap justify-between gap-2">
                    <span>
                      {formatCurrency(fee.paid)} paid of {formatCurrency(fee.amount)}
                    </span>
                    <strong>{percent}% paid</strong>
                  </div>
                  <PaymentProgress percent={percent} />
                </div>
                <div className="flex justify-between gap-3 border-t pt-4">
                  <div>
                    <strong>Latest payment</strong>
                    <p className="text-muted-foreground">
                      {fee.latest
                        ? formatCalendarDate(fee.latest.paidOn) + " · " + fee.latest.reference
                        : "No payments recorded."}
                    </p>
                  </div>
                  {fee.latest && <strong>{formatCurrency(fee.latest.amount)}</strong>}
                </div>
              </>
            ) : (
              "No fee assigned."
            )}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>My marksheet</CardTitle>
          <p className="text-muted-foreground">
            {student.resultsPublishedAt ? (
              <>
                Results published{" "}
                <LocalDateTime value={student.resultsPublishedAt.toISOString()} dateOnly />
              </>
            ) : (
              "Your results have not been published yet."
            )}
          </p>
          <CardAction>
            <Link className={buttonVariants({ variant: "outline" })} href="/student/marksheet">
              View marksheet
            </Link>
          </CardAction>
        </CardHeader>
      </Card>
    </div>
  );
}
