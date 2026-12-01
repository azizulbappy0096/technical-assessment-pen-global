import "server-only";

import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";

import { Prisma } from "@/generated/prisma/client";
import { failure, type ActionResult } from "@/lib/action-result";
import { db } from "@/lib/db";

import type { EnrolmentInput } from "./contracts";

export async function getEnrolmentOptions() {
  const [programmes, years] = await Promise.all([
    db.programme.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true, defaultFee: true },
    }),
    db.academicYear.findMany({ orderBy: { startsOn: "desc" }, select: { id: true, label: true } }),
  ]);
  return {
    programmes: programmes.map((programme) => ({
      ...programme,
      defaultFee: programme.defaultFee.toString(),
    })),
    years,
  };
}

export async function createEnrolment(
  input: EnrolmentInput,
): Promise<ActionResult<{ studentNumber: string; email: string }>> {
  const passwordHash = await hashPassword(input.password);

  return db.$transaction(async (tx) => {
    const [programme, year] = await Promise.all([
      tx.programme.findFirst({
        where: { id: input.programmeId, isActive: true },
        select: { defaultFee: true },
      }),
      tx.academicYear.findUnique({ where: { id: input.academicYearId }, select: { id: true } }),
    ]);

    if (!programme || !year) return failure("Select an available programme and academic year.");

    // A temporary unique email allows the database to generate the student number first.
    const user = await tx.user.create({
      data: {
        name: input.name,
        email: input.email || `${randomUUID()}@student.com`,
        role: "STUDENT",
      },
    });
    const student = await tx.student.create({
      data: {
        userId: user.id,
        dateOfBirth: new Date(`${input.dateOfBirth}T00:00:00Z`),
        programmeId: input.programmeId,
        academicYearId: input.academicYearId,
        status: input.status,
      },
    });
    const email = input.email || `${student.studentNumber.toLowerCase()}@student.com`;
    if (!input.email) await tx.user.update({ where: { id: user.id }, data: { email } });
    await tx.account.create({
      data: {
        userId: user.id,
        accountId: user.id,
        providerId: "credential",
        password: passwordHash,
      },
    });
    await tx.studentFee.create({
      data: {
        studentId: student.id,
        amount: programme.defaultFee,
        dueDate: new Date(`${input.dueDate}T00:00:00Z`),
      },
    });

    return { error: null, data: { studentNumber: student.studentNumber, email } };
  });
}

export function isUniqueEmailError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002" &&
    JSON.stringify(error.meta ?? {}).includes("email")
  );
}
