import { registryToday } from "@/lib/formatters";
import "server-only";

import { db } from "@/lib/db";

type OverdueTotal = { count: bigint; amount: string };
type OverdueBalance = {
  id: string;
  name: string;
  studentNumber: string;
  dueDate: Date;
  outstanding: string;
};

export async function getStaffDashboard() {
  const now = new Date();
  const today = registryToday(now);
  const registryDate = today.toISOString().slice(0, 10);

  const yearPromise = db.academicYear.findFirst({
    where: { startsOn: { lte: today }, endsOn: { gte: today } },
    orderBy: [{ startsOn: "desc" }, { label: "asc" }],
    select: { id: true, label: true },
  });

  const overdueTotalPromise = db.$queryRaw<OverdueTotal[]>`
    WITH balances AS (
      SELECT f.id, f.amount - COALESCE(SUM(p.amount), 0) AS outstanding
      FROM "StudentFee" f
      LEFT JOIN "Payment" p ON p."studentFeeId" = f.id
      WHERE f."dueDate" < ${registryDate}::date
      GROUP BY f.id
    )
    SELECT COUNT(*) AS count, COALESCE(SUM(outstanding), 0)::text AS amount
    FROM balances WHERE outstanding > 0
  `;

  const overdueBalancesPromise = db.$queryRaw<OverdueBalance[]>`
    SELECT s.id, u.name, s."studentNumber", f."dueDate",
      (f.amount - COALESCE(SUM(p.amount), 0))::text AS outstanding
    FROM "StudentFee" f
    JOIN "Student" s ON s.id = f."studentId"
    JOIN "User" u ON u.id = s."userId"
    LEFT JOIN "Payment" p ON p."studentFeeId" = f.id
    WHERE f."dueDate" < ${registryDate}::date
    GROUP BY f.id, s.id, u.id
    HAVING f.amount - COALESCE(SUM(p.amount), 0) > 0
    ORDER BY f."dueDate", s."studentNumber"
    LIMIT 5
  `;

  const upcomingCountPromise = db.assessment.count({
    where: { deadline: { gt: now }, closedAt: null },
  });
  const upcomingPromise = db.assessment.findMany({
    where: { deadline: { gt: now }, closedAt: null },
    orderBy: [{ deadline: "asc" }, { id: "asc" }],
    take: 5,
    select: {
      id: true,
      title: true,
      deadline: true,
      module: { select: { code: true, programme: { select: { name: true } } } },
    },
  });

  const [year, overdueTotals, overdueBalances, upcomingCount, upcoming] = await Promise.all([
    yearPromise,
    overdueTotalPromise,
    overdueBalancesPromise,
    upcomingCountPromise,
    upcomingPromise,
  ]);
  const enrolledCount = year
    ? await db.student.count({ where: { academicYearId: year.id, status: "ENROLLED" } })
    : 0;

  return {
    year,
    enrolledCount,
    overdueCount: Number(overdueTotals[0]?.count ?? 0),
    overdueAmount: overdueTotals[0]?.amount ?? "0",
    overdueBalances,
    upcomingCount,
    upcoming,
    now,
  };
}
