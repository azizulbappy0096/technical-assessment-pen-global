import { DirectoryFilters } from "@/components/search/directory-filters";
import { PageHeading, RecordAction, RegistryTable } from "@/components/ui/registry";
import { buttonVariants } from "@/components/ui/button";
import { LocalDateTime } from "@/components/ui/local-date-time";
import Link from "next/link";

import { Card } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  getStudentAssessmentDirectory,
  submissionStatus,
} from "@/features/student/assessments/student-assessments";
import { readFilters, type PageQuery } from "@/lib/query-params";

export default async function AssessmentsPage({
  searchParams,
}: {
  searchParams: Promise<PageQuery>;
}) {
  const { search, page } = readFilters(await searchParams);
  const { student, assessments, next } = await getStudentAssessmentDirectory(search, page);

  return (
    <div className="space-y-5">
      <PageHeading
        title="My assessments"
        detail={
          student
            ? [student.user.name, student.studentNumber, student.programme.name].join(" · ")
            : undefined
        }
      />
      {next && (
        <Card className="flex flex-wrap flex-row items-center justify-between border-l-4 border-l-primary bg-muted p-5">
          <div>
            <p className="text-sm text-muted-foreground">Next deadline</p>
            <Link
              href={"/student/assessments/" + next.id}
              className="font-heading text-2xl underline"
            >
              {next.title}
            </Link>
            <p>
              <LocalDateTime value={next.deadline.toISOString()} />
            </p>
          </div>
          <Link className={buttonVariants()} href={"/student/assessments/" + next.id}>
            Open assessment
          </Link>
        </Card>
      )}
      <RegistryTable
        title="Recent assessments"
        toolbar={
          <DirectoryFilters
            path="/student/assessments"
            filters={{ search }}
            searchLabel="Search title or module"
          />
        }
        columns={["Assessment", "Deadline (local time)", "Submission", "Actions"]}
        empty={
          search
            ? "No assessments match your search."
            : "No assessments are available for your enrolment."
        }
        footer={
          <Pagination
            pathname="/student/assessments"
            itemName="assessments"
            {...assessments.paging}
            filters={{ search }}
          />
        }
        records={assessments.items.map((assessment) => ({
          key: assessment.id,
          cells: [
            <Link
              key="assessment"
              className="font-semibold"
              href={"/student/assessments/" + assessment.id}
            >
              <span className="underline">{assessment.title}</span>
              <small className="block">
                {assessment.module.code} · {assessment.module.title}
              </small>
            </Link>,
            <LocalDateTime key="deadline" value={assessment.deadline.toISOString()} />,
            <StatusBadge key="submission">
              {submissionStatus(
                assessment.deadline,
                assessment.submissions[0]?.firstSubmittedAt,
                assessment.closedAt,
              )}
            </StatusBadge>,
            <RecordAction
              key="open"
              label="Open"
              href={"/student/assessments/" + assessment.id}
              name={assessment.title}
            />,
          ],
        }))}
      />
    </div>
  );
}
