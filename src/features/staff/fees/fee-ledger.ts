import "server-only";
import { feeStatusSql } from "./fee-status-sql";
import { pageOffset } from "@/lib/query-params";

import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

type LedgerEntry = {
  id: string;
  name: string;
  studentNumber: string;
  amount: Prisma.Decimal;
  paid: Prisma.Decimal;
  outstanding: Prisma.Decimal;
  dueDate: Date;
  status: string;
};

type LedgerTotals = {
  overdueCount: number;
  amount: Prisma.Decimal;
  paid: Prisma.Decimal;
  outstanding: Prisma.Decimal;
};

function ledgerQuery() {
  return Prisma.sql`WITH ledger AS (
    SELECT student.id, account.name, student."studentNumber",
           fee.amount, fee."dueDate", payments.paid,
           fee.amount - payments.paid AS outstanding, ${feeStatusSql()} AS status
    FROM "Student" student
    JOIN "User" account ON account.id = student."userId"
    JOIN "StudentFee" fee ON fee."studentId" = student.id
    CROSS JOIN LATERAL (
      SELECT COALESCE(SUM(amount), 0) AS paid
      FROM "Payment" WHERE "studentFeeId" = fee.id
    ) payments
  )`;
}

async function getLedgerEntries(search: string, filter: Prisma.Sql, page: number) {
  const ledger = ledgerQuery();
  const where = Prisma.sql`WHERE (strpos(lower(name), lower(${search})) > 0
    OR strpos(lower("studentNumber"), lower(${search})) > 0) AND ${filter}`;

  const [summary] = await db.$queryRaw<{ count: number }[]>(
    Prisma.sql`${ledger} SELECT COUNT(*)::int AS count FROM ledger ${where}`,
  );
  const total = summary.count;
  const limit = 10;
  const offset = pageOffset(page, total, limit);

  const entries = await db.$queryRaw<LedgerEntry[]>(Prisma.sql`${ledger}
    SELECT * FROM ledger ${where} ORDER BY name, "studentNumber" LIMIT ${limit} OFFSET ${offset}`);
  return { items: entries, paging: { limit, offset, total } };
}

export async function getFeeLedger(search: string, status: string, page: number) {
  const filter = Prisma.sql`(${status} = '' OR status = ${status})`;
  const [ledgerEntries, [totals]] = await Promise.all([
    getLedgerEntries(search, filter, page),
    db.$queryRaw<LedgerTotals[]>(Prisma.sql`${ledgerQuery()}
      SELECT COALESCE(SUM(amount),0) AS amount, COALESCE(SUM(paid),0) AS paid,
        COALESCE(SUM(outstanding),0) AS outstanding, COUNT(*) FILTER (WHERE status = 'Overdue')::int AS "overdueCount" FROM ledger`),
  ]);

  return { ledgerEntries, totals };
}
