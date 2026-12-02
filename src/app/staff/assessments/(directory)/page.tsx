import { db } from "@/lib/db";
import { buttonVariants } from "@/components/ui/button";
import { PageHeading, RecordAction } from "@/components/ui/registry";
import { LocalDateTime } from "@/components/ui/local-date-time";
import Link from "next/link";

import { DirectoryFilters } from "@/components/search/directory-filters";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableCell, TableHead } from "@/components/ui/table";
import { getStaffAssessments } from "@/features/staff/assessments/assessment-directory";
import { readFilters, type PageQuery } from "@/lib/query-params";

export default async function StaffAssessmentsPage({
  searchParams,
}: {
  searchParams: Promise<PageQuery>;
}) {
  const { search, year, programme, page } = readFilters(await searchParams);
  const [directory, selected] = await Promise.all([
    getStaffAssessments({ search, year, programme, page }),
    programme
      ? db.programme.findUnique({ where: { code: programme }, select: { name: true } })
      : null,
  ]);
  const filtered = !!(search || year || programme);

  return (
    <div className="space-y-6">
      <PageHeading
        title="Assessments"
        detail="Manage deadlines and review student submissions."
        action={
          <Link href="/staff/assessments/new" className={buttonVariants()}>
            Create assessment
          </Link>
        }
      />
      <section aria-label="Assessments" className="overflow-hidden rounded-lg border bg-card">
        <DirectoryFilters
          path="/staff/assessments"
          searchLabel="Search title or module"
          filters={{ search, year, programme }}
          selects={[
            { name: "year", label: "All years", endpoint: "/api/academic-years?use=filter" },
            {
              name: "programme",
              label: "All programmes",
              endpoint: "/api/programmes?use=filter",
              selectedLabel: selected?.name,
            },
          ]}
        />
        {directory.items.length ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <thead>
                  <tr>
                    <TableHead>Assessment</TableHead>
                    <TableHead>Programme</TableHead>
                    <TableHead>Deadline (local time)</TableHead>
                    <TableHead>Submissions</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </tr>
                </thead>
                <tbody>
                  {directory.items.map((item) => (
                    <tr key={item.id}>
                      <TableCell>
                        <span className="block font-semibold space-x-3">
                          <Link className="hover:underline" href={"/staff/assessments/" + item.id}>
                            {item.title}
                          </Link>
                          {item.closedAt && <StatusBadge>Closed</StatusBadge>}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {item.module.code} · {item.module.title}
                        </span>
                      </TableCell>
                      <TableCell>{item.module.programme.name}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        <LocalDateTime value={item.deadline.toISOString()} />
                      </TableCell>
                      <TableCell>
                        {item.submissionCount} / {item.studentCount}
                        {item.lateCount > 0 && ` · ${item.lateCount} late`}
                      </TableCell>
                      <TableCell>
                        <RecordAction href={"/staff/assessments/" + item.id} name={item.title} />
                      </TableCell>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className="md:hidden">
              {directory.items.map((item) => (
                <li key={item.id} className="space-y-1 border-t px-4 py-4 text-sm">
                  <p className="font-semibold space-x-2">
                    <Link className="hover:underline" href={"/staff/assessments/" + item.id}>
                      {item.title}
                    </Link>
                    {item.closedAt && <StatusBadge>Closed</StatusBadge>}
                  </p>
                  <p className="text-muted-foreground">
                    {item.module.code} · {item.module.title}
                  </p>
                  <p>{item.module.programme.name}</p>
                  <p>
                    Deadline: <LocalDateTime value={item.deadline.toISOString()} />
                  </p>
                  <p>
                    Submissions: {item.submissionCount} / {item.studentCount}
                    {item.lateCount > 0 && ` · ${item.lateCount} late`}
                  </p>
                  <RecordAction href={"/staff/assessments/" + item.id} name={item.title} />
                </li>
              ))}
            </ul>
            <Pagination
              {...directory.paging}
              itemName="assessments"
              pathname="/staff/assessments"
              filters={{ search, year, programme }}
            />
          </>
        ) : (
          <div className="border-t p-5 text-sm">
            <p className="font-semibold">
              {filtered ? "No assessments match your search" : "No assessments yet"}
            </p>
            <p className="mt-1 text-muted-foreground">
              {filtered
                ? "Try a different title or module, or clear the filters."
                : "Create an assessment to start the list."}
            </p>
            {filtered && (
              <Link
                href="/staff/assessments"
                className="mt-4 inline-flex min-h-11 items-center rounded-md border px-3 font-semibold hover:bg-muted"
              >
                Clear filters
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
