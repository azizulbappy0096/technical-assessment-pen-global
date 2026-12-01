import "server-only";

import { feeStatusSql } from "@/features/staff/fees/fee-status-sql";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { pageOffset } from "@/lib/query-params";

type StudentResult = {
  id: string;
  name: string;
  studentNumber: string;
  programme: string;
  status: string;
  average: Prisma.Decimal | null;
  published: boolean;
};

export async function getStudentResults(search: string, programme: string, page: number) {
  const students = Prisma.sql`FROM "Student" student
    JOIN "User" account ON account.id = student."userId"
    JOIN "Programme" programme ON programme.id = student."programmeId"
    WHERE (strpos(lower(account.name), lower(${search})) > 0
      OR strpos(lower(student."studentNumber"), lower(${search})) > 0)
      AND (${programme} = '' OR programme.code = ${programme})`;

  const [{ total }] = await db.$queryRaw<{ total: number }[]>(
    Prisma.sql`SELECT COUNT(*)::int AS total ${students}`,
  );
  const limit = 10;
  const offset = pageOffset(page, total, limit);
  const items = await db.$queryRaw<StudentResult[]>(Prisma.sql`
    WITH student_page AS (
      SELECT student.id, account.name, student."studentNumber", programme.name AS programme,
             student."academicYearId", student."programmeId",
             student."resultsPublishedAt" IS NOT NULL AS published
      ${students}
      ORDER BY account.name, student."studentNumber" LIMIT ${limit} OFFSET ${offset}
    )
    SELECT student.id, student.name, student."studentNumber", student.programme,
           ${feeStatusSql()} AS status, grades.average, student.published
    FROM student_page student
    LEFT JOIN "StudentFee" fee ON fee."studentId" = student.id
    CROSS JOIN LATERAL (
      SELECT COALESCE(SUM(amount), 0) AS paid
      FROM "Payment" WHERE "studentFeeId" = fee.id
    ) payments
    CROSS JOIN LATERAL (
      SELECT AVG(grade.mark) AS average FROM "Grade" grade
      JOIN "Assessment" assessment ON assessment.id = grade."assessmentId"
      JOIN "Module" module ON module.id = assessment."moduleId"
      WHERE grade."studentId" = student.id
        AND assessment."academicYearId" = student."academicYearId"
        AND module."programmeId" = student."programmeId"
    ) grades
    ORDER BY student.name, student."studentNumber"`);
  return { items, paging: { limit, offset, total } };
}
