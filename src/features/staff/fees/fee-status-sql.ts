import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { registryToday } from "@/lib/formatters";

export function feeStatusSql() {
  const today = registryToday().toISOString().slice(0, 10);
  return Prisma.sql`CASE
  WHEN fee.id IS NULL THEN 'Unassigned'
  WHEN fee.amount = payments.paid THEN 'Paid'
  WHEN fee."dueDate" < ${today}::date THEN 'Overdue'
  ELSE 'Outstanding'
END`;
}
