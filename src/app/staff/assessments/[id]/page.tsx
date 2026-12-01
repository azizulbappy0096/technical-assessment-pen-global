import { Metrics, PageHeading, RecordAction, RegistryTable } from "@/components/ui/registry";
import { buttonVariants } from "@/components/ui/button";
import { formatDeadlineFields } from "@/lib/formatters";
import { LocalDateTime } from "@/components/ui/local-date-time";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DirectoryFilters } from "@/components/search/directory-filters";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { GradeForm } from "@/features/staff/assessments/components/grade-form";
import { ManageAssessment } from "@/features/staff/assessments/components/manage-assessment";
import { getAssessmentRecord } from "@/features/staff/assessments/management";
import { gradeClassification } from "@/lib/classification";
import { isUuid } from "@/lib/identifiers";
import { readFilters, type PageQuery } from "@/lib/query-params";

export default async function AssessmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const { search, status, page } = readFilters(await searchParams);
  const record = await getAssessmentRecord(id, search, status, page);
  if (!record) notFound();

  const { assessment, students, summary } = record;
  const defaults = {
    title: assessment.title,
    moduleId: assessment.moduleId,
    academicYearId: assessment.academicYearId,
    ...formatDeadlineFields(assessment.deadline),
  };
  const path = "/staff/assessments/" + id;

  return (
    <div className="space-y-5">
      <nav className="text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link className="hover:underline" href="/staff/assessments">
          Assessments
        </Link>{" "}
        / Assessment details
      </nav>
      <PageHeading
        title={assessment.title}
        detail={
          <>
            {[
              assessment.module.code,
              assessment.module.programme.name,
              assessment.academicYear.label,
            ].join(" · ")}{" "}
            <StatusBadge>
              {assessment.closedAt
                ? "Closed"
                : assessment.deadline <= new Date()
                  ? "Past deadline"
                  : "Open"}
            </StatusBadge>
          </>
        }
        action={
          <ManageAssessment
            id={id}
            defaults={defaults}
            locked={!!(assessment._count.grades || assessment._count.submissions)}
            closed={!!assessment.closedAt}
            moduleLabel={assessment.module.code + " · " + assessment.module.title}
            yearLabel={assessment.academicYear.label}
          />
        }
      />
      <Metrics
        items={[
          { label: "Deadline", value: <LocalDateTime value={assessment.deadline.toISOString()} /> },
          {
            label: "Submitted",
            value: summary.submitted + " of " + summary.eligible,
            detail: "Eligible students",
          },
          { label: "Late", detail: "After the deadline", value: summary.late },
          {
            label: "Graded",
            detail: "Recorded marks",
            value: summary.graded + " of " + summary.eligible,
          },
        ]}
      />
      <RegistryTable
        toolbar={
          <DirectoryFilters
            path={path}
            filters={{ search, status }}
            selects={[
              {
                name: "status",
                label: "All submission statuses",
                options: ["Missing", "On time", "Late"].map((label) => ({ value: label, label })),
              },
            ]}
          />
        }
        title="Submissions & grading"
        detail="Enter a mark from 0 to 100. Changing a mark withholds that student’s results."
        action={
          <Link className={buttonVariants({ variant: "outline" })} href="/staff/results">
            Manage publication
          </Link>
        }
        columns={[
          "Student",
          "Submission",
          "Mark / 100",
          "Classification",
          "Results visibility",
          "Actions",
        ]}
        empty="No eligible students match your filters."
        records={students.items.map((student) => {
          const mark = student.grades[0]?.mark;
          const file = student.submissions[0];
          return {
            key: student.id,
            cells: [
              <Link key="student" className="underline" href={"/staff/students/" + student.id}>
                {student.user.name}
                <small className="block">{student.studentNumber}</small>
              </Link>,
              file ? (
                <div key="file">
                  <a
                    className="underline break-all"
                    href={"/api/submissions/" + file.id + "/download"}
                  >
                    {file.originalFilename}
                  </a>
                  <p>
                    <StatusBadge>
                      {file.firstSubmittedAt >= assessment.deadline ? "Late" : "On time"}
                    </StatusBadge>{" "}
                    · {(file.fileSize / 1024).toFixed(1)} KiB ·{" "}
                    <LocalDateTime value={file.lastSubmittedAt.toISOString()} />
                  </p>
                </div>
              ) : (
                <StatusBadge key="submission">No submission</StatusBadge>
              ),
              <GradeForm
                key={mark?.toString() ?? "new"}
                id={id}
                studentId={student.id}
                name={student.user.name}
                initial={mark?.toString() ?? null}
              />,
              mark ? (
                <StatusBadge key="classification">
                  {gradeClassification(mark.toNumber())}
                </StatusBadge>
              ) : (
                "—"
              ),
              <StatusBadge key="visibility">
                {student.resultsPublishedAt ? "Published" : "Withheld"}
              </StatusBadge>,
              <RecordAction
                key="record"
                href={"/staff/students/" + student.id}
                name={student.user.name}
              />,
            ],
          };
        })}
        footer={
          <Pagination
            {...students.paging}
            itemName="students"
            pathname={path}
            filters={{ search, status }}
          />
        }
      />
    </div>
  );
}
