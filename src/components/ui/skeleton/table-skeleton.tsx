import { Skeleton } from "./skeleton";
import { Table, TableCell, TableHead } from "@/components/ui/table";

export function TableSkeleton({
  columns,
  recordCount = 5,
}: {
  columns: number;
  recordCount?: number;
}) {
  return (
    <div className="overflow-x-auto" aria-hidden="true">
      <Table>
        <thead>
          <tr>
            {Array.from({ length: columns }, (_, index) => (
              <TableHead key={index}>
                <Skeleton className="h-3 w-20" />
              </TableHead>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: recordCount }, (_, recordIndex) => (
            <tr key={recordIndex}>
              {Array.from({ length: columns }, (_, column) => (
                <TableCell key={column}>
                  <Skeleton className="h-4 w-full max-w-40" />
                  {column === 0 && <Skeleton className="mt-2 h-3 w-24" />}
                </TableCell>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
