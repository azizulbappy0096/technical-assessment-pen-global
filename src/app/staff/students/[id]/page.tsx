import { PaymentProgress, RecordAction } from "@/components/ui/registry";
import { registryToday, formatCurrency, formatCalendarDate } from "@/lib/formatters";
import { LocalDateTime } from "@/components/ui/local-date-time";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableCell, TableHead } from "@/components/ui/table";
import {
  DetailsDialog,
  FeeDialog,
  PaymentDialog,
  PublicationDialog,
} from "@/features/staff/students/components/record-forms";
import { getStudentRecord } from "@/features/staff/students/student-records";
import { gradeClassification } from "@/lib/classification";
import { isUuid } from "@/lib/identifiers";

export default async function StudentRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const record = await getStudentRecord(id);
  if (!record) notFound();

  const { student, paid, outstanding } = record;

  const grades = student.grades;
  const average = grades.length
    ? grades.reduce((sum, grade) => sum + Number(grade.mark), 0) / grades.length
    : null;
  const overdue =
    !!student.fee && outstanding.greaterThan(0) && student.fee.dueDate < registryToday();
  const paidPercent =
    student.fee && student.fee.amount.greaterThan(0)
      ? Math.min(100, Math.round(paid.div(student.fee.amount).times(100).toNumber()))
      : 0;

  const actionProps = {
    id,
    studentNumber: student.studentNumber,
    name: student.user.name,
    details: {
      name: student.user.name,
      dateOfBirth: student.dateOfBirth.toISOString().slice(0, 10),
      programmeId: student.programmeId,
      academicYearId: student.academicYearId,
      status: student.status,
    },
    programmeLabel: student.programme.name,
    yearLabel: student.academicYear.label,
    fee: student.fee
      ? {
          amount: student.fee.amount.toFixed(2),
          dueDate: student.fee.dueDate.toISOString().slice(0, 10),
        }
      : null,
    paid: paid.toFixed(2),
    outstanding: outstanding.toFixed(2),
    published: !!student.resultsPublishedAt,
    hasGrades: grades.length > 0,
  };

  return (
    <div className="space-y-6">
      <header>
        <nav aria-label="Breadcrumb" className="mb-2 text-sm text-muted-foreground">
          <Link className="hover:underline" href="/staff/students">
            Students
          </Link>{" "}
          / Student record
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">
              {student.user.name}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {student.studentNumber} · {student.programme.name} · {student.academicYear.label}
            </p>
          </div>
          <DetailsDialog {...actionProps} />
        </div>
        <div aria-hidden="true" className="mt-5 h-0.5 w-11 bg-ring" />
      </header>
      <div className="grid gap-4 lg:grid-cols-[minmax(18rem,0.55fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="border-b pb-4">
            <CardTitle>Personal details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-3 text-sm">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <StatusBadge>{student.status}</StatusBadge>
              </dd>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="break-all">{student.user.email}</dd>
              <dt className="text-muted-foreground">Date of birth</dt>
              <dd>{formatCalendarDate(student.dateOfBirth)}</dd>
              <dt className="text-muted-foreground">Programme</dt>
              <dd>{student.programme.name}</dd>
              <dt className="text-muted-foreground">Academic year</dt>
              <dd>{student.academicYear.label}</dd>
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="border-b pb-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle id="tuition-fees">
                  Tuition fees {overdue && <StatusBadge>Overdue</StatusBadge>}
                </CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  {student.fee
                    ? `Due ${formatCalendarDate(student.fee.dueDate)}`
                    : "No fee assigned"}
                </p>
              </div>
              {actionProps.fee && (
                <div className="flex flex-wrap gap-2">
                  <FeeDialog {...actionProps} fee={actionProps.fee} />
                  <PaymentDialog {...actionProps} />
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Assigned fee</p>
                <p className="font-semibold">{formatCurrency(student.fee?.amount ?? 0)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Paid</p>
                <p className="font-semibold text-emerald-800">{formatCurrency(paid)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Outstanding</p>
                <p className="font-semibold">{formatCurrency(outstanding)}</p>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-xs">
                <span>Payment progress</span>
                <span>{paidPercent}% paid</span>
              </div>
              <PaymentProgress percent={paidPercent} />
            </div>
          </CardContent>
          <div className="border-t">
            <h2 className="px-4 py-3 text-sm font-semibold">Payment history</h2>
            {student.fee?.payments.length ? (
              <div className="overflow-x-auto">
                <Table>
                  <thead>
                    <tr>
                      <TableHead>Payment date</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead>Amount</TableHead>
                    </tr>
                  </thead>
                  <tbody>
                    {student.fee.payments.map((payment) => (
                      <tr key={payment.id}>
                        <TableCell className="whitespace-nowrap">
                          {formatCalendarDate(payment.paidOn)}
                        </TableCell>
                        <TableCell className="break-all">{payment.reference}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          {formatCurrency(payment.amount)}
                        </TableCell>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            ) : (
              <p className="px-4 pb-4 text-sm text-muted-foreground">No payments recorded.</p>
            )}
          </div>
        </Card>
      </div>
      <Card>
        <CardHeader className="border-b pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle id="marksheet">Marksheet</CardTitle>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>
                  {average === null ? "No grades recorded" : `Average mark ${Math.round(average)}%`}
                </span>
                {average !== null && <StatusBadge>{gradeClassification(average)}</StatusBadge>}
                <span>·</span>
                <StatusBadge>{student.resultsPublishedAt ? "Published" : "Withheld"}</StatusBadge>
                {student.resultsPublishedAt && (
                  <span>
                    · <LocalDateTime value={student.resultsPublishedAt.toISOString()} dateOnly />
                  </span>
                )}
              </div>
            </div>
            <PublicationDialog {...actionProps} />
          </div>
        </CardHeader>
        {grades.length ? (
          <div className="overflow-x-auto">
            <Table>
              <thead>
                <tr>
                  <TableHead>Assessment</TableHead>
                  <TableHead>Submission</TableHead>
                  <TableHead>Mark / 100</TableHead>
                  <TableHead>Classification</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </tr>
              </thead>
              <tbody>
                {grades.map((grade) => {
                  const submission = student.submissions.find(
                    (item) => item.assessmentId === grade.assessmentId,
                  );
                  const gradeClass = gradeClassification(Number(grade.mark));
                  return (
                    <tr key={grade.id}>
                      <TableCell>
                        <Link
                          className="block font-semibold hover:underline"
                          href={"/staff/assessments/" + grade.assessmentId}
                        >
                          {grade.assessment.title}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                          {grade.assessment.module.code}
                        </span>
                      </TableCell>
                      <TableCell>
                        {submission ? (
                          <StatusBadge>
                            {submission.firstSubmittedAt >= grade.assessment.deadline
                              ? "Late"
                              : "On time"}
                          </StatusBadge>
                        ) : (
                          <StatusBadge>No submission</StatusBadge>
                        )}
                      </TableCell>
                      <TableCell>{Number(grade.mark)}</TableCell>
                      <TableCell>
                        <StatusBadge>{gradeClass}</StatusBadge>
                      </TableCell>
                      <TableCell>
                        <RecordAction
                          href={"/staff/assessments/" + grade.assessmentId}
                          name={grade.assessment.title}
                        />
                      </TableCell>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        ) : (
          <CardContent className="text-sm text-muted-foreground">
            There are no marks to display yet.
          </CardContent>
        )}
      </Card>
    </div>
  );
}
