import { db } from "@/lib/db";
import { buttonVariants } from "@/components/ui/button";
import { PageHeading, RecordAction } from "@/components/ui/registry";
import Link from "next/link";

import { DirectoryFilters } from "@/components/search/directory-filters";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableCell, TableHead } from "@/components/ui/table";
import { getStaffStudents } from "@/features/staff/students/student-records";
import { EnrolmentStatus } from "@/generated/prisma/client";
import { readFilters, type PageQuery } from "@/lib/query-params";

const statuses = Object.values(EnrolmentStatus);

export default async function StaffStudentsPage({
  searchParams,
}: {
  searchParams: Promise<PageQuery>;
}) {
  const {
    search,
    status: rawStatus,
    programme: rawProgramme,
    page,
  } = readFilters(await searchParams);
  const programme = rawProgramme.slice(0, 40);
  const status = statuses.find((status) => status === rawStatus) ?? "";

  const [directory, selected] = await Promise.all([
    getStaffStudents({ search, programme, status, page }),
    programme
      ? db.programme.findUnique({ where: { code: programme }, select: { name: true } })
      : null,
  ]);

  return (
    <div className="space-y-6">
      <PageHeading
        title="Students"
        detail="Find student records and manage enrolment."
        action={
          <Link href="/staff/students/new" className={buttonVariants()}>
            Enrol student
          </Link>
        }
      />

      <section aria-label="Student directory" className="overflow-hidden rounded-lg border bg-card">
        <DirectoryFilters
          path="/staff/students"
          filters={{ search, programme, status }}
          selects={[
            {
              name: "programme",
              label: "All programmes",
              endpoint: "/api/programmes?use=filter",
              selectedLabel: selected?.name,
            },
            {
              name: "status",
              label: "All statuses",
              options: statuses.map((status) => ({
                value: status,
                label: status[0] + status.slice(1).toLowerCase(),
              })),
            },
          ]}
        />

        {directory.items.length ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <thead>
                  <tr>
                    <TableHead>Student</TableHead>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Programme</TableHead>
                    <TableHead>Academic year</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <span className="sr-only">Record</span>
                    </TableHead>
                  </tr>
                </thead>
                <tbody>
                  {directory.items.map((student) => (
                    <tr key={student.id}>
                      <TableCell>
                        <span className="block font-semibold">
                          <Link className="hover:underline" href={"/staff/students/" + student.id}>
                            {student.user.name}
                          </Link>
                        </span>
                        <span className="text-xs text-muted-foreground">{student.user.email}</span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{student.studentNumber}</TableCell>
                      <TableCell>{student.programme.name}</TableCell>
                      <TableCell>{student.academicYear.label}</TableCell>
                      <TableCell>
                        <StatusBadge>{student.status}</StatusBadge>
                      </TableCell>
                      <TableCell>
                        <RecordAction
                          href={`/staff/students/${student.id}`}
                          name={student.user.name}
                        />
                      </TableCell>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <ul className="md:hidden">
              {directory.items.map((student) => (
                <li
                  key={student.id}
                  className="flex items-start justify-between gap-3 border-t px-4 py-4 text-sm"
                >
                  <div className="min-w-0">
                    <Link
                      className="font-semibold hover:underline"
                      href={"/staff/students/" + student.id}
                    >
                      {student.user.name}
                    </Link>
                    <p className="text-muted-foreground">{student.studentNumber}</p>
                    <p className="text-muted-foreground">{student.programme.name}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <StatusBadge>{student.status}</StatusBadge>
                    <RecordAction href={`/staff/students/${student.id}`} name={student.user.name} />
                  </div>
                </li>
              ))}
            </ul>
            <Pagination
              {...directory.paging}
              itemName="students"
              pathname="/staff/students"
              filters={{ search, programme, status }}
            />
          </>
        ) : (
          <div className="border-t p-5 text-sm">
            <p className="font-semibold">
              {search || programme || status ? "No students match your search" : "No students yet"}
            </p>
            <p className="mt-1 text-muted-foreground">
              {search || programme || status
                ? "Try a different name or student ID, or clear the filters."
                : "Enrol a student to start the directory."}
            </p>
            {(search || programme || status) && (
              <Link
                href="/staff/students"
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
