import { db } from "@/lib/db";
import { PageHeading, RecordAction, RegistryTable } from "@/components/ui/registry";
import Link from "next/link";

import { DirectoryFilters } from "@/components/search/directory-filters";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { getStudentResults } from "@/features/staff/results/student-results";
import { PublicationDialog } from "@/features/staff/students/components/record-forms";
import { gradeClassification } from "@/lib/classification";
import { readFilters, type PageQuery } from "@/lib/query-params";

export default async function ResultsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const { search, programme, page } = readFilters(await searchParams);
  const [studentResults, selected] = await Promise.all([
    getStudentResults(search, programme, page),
    programme
      ? db.programme.findUnique({ where: { code: programme }, select: { name: true } })
      : null,
  ]);

  return (
    <div className="space-y-5">
      <PageHeading
        title="Results"
        detail="Review student performance and manage marksheet publication."
      />
      <RegistryTable
        hideTitle
        toolbar={
          <DirectoryFilters
            path="/staff/results"
            filters={{ search, programme }}
            selects={[
              {
                name: "programme",
                label: "All programmes",
                endpoint: "/api/programmes?use=filter",
                selectedLabel: selected?.name,
              },
            ]}
          />
        }
        title="Student results"
        columns={[
          "Student",
          "Fee status",
          "Average mark",
          "Classification",
          "Publication",
          "Actions",
        ]}
        empty="No students match your filters."
        records={studentResults.items.map((result) => ({
          key: result.id,
          cells: [
            <span key="student">
              <Link
                className="font-semibold hover:underline"
                href={"/staff/students/" + result.id + "#marksheet"}
              >
                {result.name}
              </Link>
              <small className="block">
                {result.studentNumber} · {result.programme}
              </small>
            </span>,
            <StatusBadge key="fees">{result.status}</StatusBadge>,
            result.average ? result.average.toFixed(2) + "%" : "—",
            result.average ? (
              <StatusBadge key="classification">
                {gradeClassification(result.average.toNumber())}
              </StatusBadge>
            ) : (
              "—"
            ),
            <StatusBadge key="publication">
              {result.published ? "Published" : result.average ? "Withheld" : "No grades"}
            </StatusBadge>,
            <div key="actions" className="flex flex-wrap items-center gap-2">
              <RecordAction
                key="view"
                href={"/staff/students/" + result.id + "#marksheet"}
                name={result.name}
                label="View marksheet"
              />
              <PublicationDialog
                id={result.id}
                name={result.name}
                published={result.published}
                hasGrades={result.average !== null}
              />
            </div>,
          ],
        }))}
        footer={
          <Pagination
            {...studentResults.paging}
            itemName="students"
            pathname="/staff/results"
            filters={{ search, programme }}
          />
        }
      />
    </div>
  );
}
