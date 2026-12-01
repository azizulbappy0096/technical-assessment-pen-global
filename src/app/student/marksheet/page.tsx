import { DirectoryFilters } from "@/components/search/directory-filters";
import { Pagination } from "@/components/ui/pagination";
import { readFilters, type PageQuery } from "@/lib/query-params";
import { PageHeading, RecordAction } from "@/components/ui/registry";
import Link from "next/link";
import { LocalDateTime } from "@/components/ui/local-date-time";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Table, TableHead, TableCell } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { getStudentProfile } from "@/features/student";
import { getPublishedGrades } from "@/features/student/results/published-grades";
import { gradeClassification } from "@/lib/classification";

export default async function MarksheetPage({
  searchParams,
}: {
  searchParams: Promise<PageQuery>;
}) {
  const { search, page } = readFilters(await searchParams);
  const [student, { items: grades, paging }] = await Promise.all([
    getStudentProfile(),
    getPublishedGrades(search, page),
  ]);

  const canOpen = student?.status === "ENROLLED";

  return (
    <div className="space-y-5">
      <PageHeading
        title="My marksheet"
        detail={
          (student && [student.programme.name, student.academicYear.label].join(" · ")) || undefined
        }
      />
      {student?.resultsPublishedAt ? (
        <>
          <div className="flex items-center justify-between gap-4 rounded-lg border bg-card p-4 text-sm">
            <div>
              <strong>{student.user.name}</strong>
              <p className="mt-1 text-muted-foreground">{student.studentNumber}</p>
            </div>
            <div className="text-right">
              <StatusBadge>Published</StatusBadge>
              <p className="mt-1 text-muted-foreground">
                <LocalDateTime value={student.resultsPublishedAt.toISOString()} dateOnly />
              </p>
            </div>
          </div>
          <section className="overflow-hidden rounded-lg border bg-card">
            <h2 className="border-b px-5 py-4 font-semibold">Assessment results</h2>
            <DirectoryFilters
              path="/student/marksheet"
              filters={{ search }}
              searchLabel="Search title or module"
            />
            {grades.length ? (
              <Table>
                <thead className="sr-only md:not-sr-only">
                  <tr>
                    <TableHead>Assessment</TableHead>
                    <TableHead>Module</TableHead>
                    <TableHead>Mark / 100</TableHead>
                    <TableHead>Classification</TableHead>
                    {canOpen && <TableHead>Actions</TableHead>}
                  </tr>
                </thead>
                <tbody className="block md:table-row-group">
                  {grades.map((grade) => {
                    const href = "/student/assessments/" + grade.assessmentId;
                    const mark = grade.mark.toNumber();
                    return (
                      <tr
                        key={grade.id}
                        className="grid grid-cols-[1fr_auto] items-baseline gap-x-2 border-t px-4 py-3 md:table-row md:border-0 [&>td]:max-md:border-0 [&>td]:max-md:p-0"
                      >
                        <TableCell className="col-start-1 row-start-1 font-semibold">
                          {canOpen ? (
                            <Link href={href} className="hover:underline">
                              {grade.assessment.title}
                            </Link>
                          ) : (
                            grade.assessment.title
                          )}
                        </TableCell>
                        <TableCell className="col-start-1 row-start-2 text-muted-foreground">
                          {grade.assessment.module.code}
                        </TableCell>
                        <TableCell className="col-start-2 row-start-1 max-md:text-right">
                          {mark}
                          <span className="md:hidden"> / 100</span>
                        </TableCell>
                        <TableCell className="col-start-2 row-start-2 max-md:text-right">
                          <StatusBadge>{gradeClassification(mark)}</StatusBadge>
                        </TableCell>
                        {canOpen && (
                          <TableCell className="col-span-2 max-md:text-right">
                            <RecordAction href={href} name={grade.assessment.title} />
                          </TableCell>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            ) : (
              <p className="px-5 py-4 text-sm">
                {search ? "No published marks match your search." : "No published marks."}
              </p>
            )}
            <Pagination
              {...paging}
              filters={{ search }}
              pathname="/student/marksheet"
              itemName="marks"
            />
          </section>
          <p className="rounded-lg border bg-card p-4 text-sm">
            Fail below 40 · Pass from 40 · Merit from 60 · Distinction from 70
          </p>
        </>
      ) : (
        <Alert>
          <AlertTitle>{student ? "Results are withheld" : "Profile unavailable"}</AlertTitle>
          <AlertDescription>
            {student
              ? "Your marksheet will appear when the Registry publishes your results."
              : "Your student profile is unavailable. Contact the Registry team."}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
