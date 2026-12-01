import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

import { getStudentProfile } from "..";

export async function getFeeAccount() {
  const student = await getStudentProfile();
  if (!student) return null;

  const fee = await db.studentFee.findUnique({
    where: { studentId: student.id },
    select: {
      amount: true,
      dueDate: true,
      payments: {
        select: { amount: true, paidOn: true, reference: true },
        orderBy: [{ paidOn: "desc" }, { createdAt: "desc" }],
      },
    },
  });
  if (!fee) return null;

  const paid = fee.payments.reduce(
    (sum, payment) => sum.plus(payment.amount),
    new Prisma.Decimal(0),
  );
  return {
    amount: fee.amount,
    dueDate: fee.dueDate,
    paid,
    outstanding: fee.amount.minus(paid),
    latest: fee.payments[0],
  };
}
