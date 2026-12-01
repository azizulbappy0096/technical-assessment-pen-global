import "server-only";
import { pageOffset } from "@/lib/query-params";

import { Prisma, type EnrolmentStatus } from "@/generated/prisma/client";
import { failure, type ActionResult } from "@/lib/action-result";
import { db } from "@/lib/db";

import type { DetailsInput, FeeInput, PaymentInput } from "./contracts";

export const STUDENTS_PER_PAGE = 10;

export type StudentFilters = {
  search: string;
  programme: string;
  status: EnrolmentStatus | "";
  page: number;
};

export function currentGradeWhere(studentId: string): Prisma.GradeWhereInput {
  return {
    assessment: {
      academicYear: { students: { some: { id: studentId } } },
      module: { programme: { students: { some: { id: studentId } } } },
    },
  };
}

export async function getStaffStudents(filters: StudentFilters) {
  const where: Prisma.StudentWhereInput = {
    ...(filters.search && {
      OR: [
        { studentNumber: { contains: filters.search, mode: "insensitive" } },
        { user: { name: { contains: filters.search, mode: "insensitive" } } },
      ],
    }),
    ...(filters.programme && { programme: { code: filters.programme } }),
    ...(filters.status && { status: filters.status }),
  };

  const [total, programmes] = await Promise.all([
    db.student.count({ where }),
    db.programme.findMany({ orderBy: { name: "asc" }, select: { code: true, name: true } }),
  ]);

  const offset = pageOffset(filters.page, total, STUDENTS_PER_PAGE);

  const students = await db.student.findMany({
    where,
    orderBy: [{ user: { name: "asc" } }, { studentNumber: "asc" }],
    skip: offset,
    take: STUDENTS_PER_PAGE,
    select: {
      id: true,
      studentNumber: true,
      status: true,
      user: { select: { name: true, email: true } },
      programme: { select: { name: true } },
      academicYear: { select: { label: true } },
    },
  });
  return {
    students: { items: students, paging: { limit: STUDENTS_PER_PAGE, offset, total } },
    programmes,
  };
}

export async function getStudentRecord(id: string) {
  const [student, programmes, years] = await Promise.all([
    db.student.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
        programme: { select: { name: true } },
        academicYear: { select: { label: true } },
        fee: { include: { payments: { orderBy: [{ paidOn: "desc" }, { createdAt: "desc" }] } } },
        grades: {
          where: currentGradeWhere(id),
          include: { assessment: { include: { module: true } } },
          orderBy: { assessment: { title: "asc" } },
        },
        submissions: { select: { assessmentId: true, firstSubmittedAt: true } },
      },
    }),
    db.programme.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    db.academicYear.findMany({ select: { id: true, label: true }, orderBy: { startsOn: "desc" } }),
  ]);

  if (!student) return null;
  const paid =
    student.fee?.payments.reduce(
      (sum, payment) => sum.plus(payment.amount),
      new Prisma.Decimal(0),
    ) ?? new Prisma.Decimal(0);

  return {
    student,
    programmes,
    years,
    paid,
    outstanding: student.fee?.amount.minus(paid) ?? new Prisma.Decimal(0),
  };
}

export async function updateDetails(
  id: string,
  input: DetailsInput,
): Promise<ActionResult<{ id: string }>> {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Student" WHERE id = ${id}::uuid FOR UPDATE`;

    const [student, programme, year] = await Promise.all([
      tx.student.findUnique({
        where: { id },
        select: { id: true, userId: true, programmeId: true, academicYearId: true },
      }),
      tx.programme.findUnique({ where: { id: input.programmeId }, select: { isActive: true } }),
      tx.academicYear.findUnique({ where: { id: input.academicYearId }, select: { id: true } }),
    ]);

    if (!student) return failure("Student was not found.");
    if (!programme?.isActive || !year)
      return failure("Select an available programme and academic year.");

    if (
      student.programmeId !== input.programmeId ||
      student.academicYearId !== input.academicYearId
    ) {
      const [grades, submissions] = await Promise.all([
        tx.grade.count({ where: { studentId: id } }),
        tx.submission.count({ where: { studentId: id } }),
      ]);

      if (grades || submissions)
        return failure("Programme and year cannot change after academic work exists.");
    }

    const academicPlacementChanged =
      student.programmeId !== input.programmeId || student.academicYearId !== input.academicYearId;

    await tx.student.update({
      where: { id },
      data: {
        dateOfBirth: new Date(`${input.dateOfBirth}T00:00:00Z`),
        programmeId: input.programmeId,
        academicYearId: input.academicYearId,
        status: input.status,
        ...(academicPlacementChanged
          ? { resultsPublishedAt: null, resultsPublishedById: null }
          : {}),
      },
    });

    await tx.user.update({ where: { id: student.userId }, data: { name: input.name } });

    return { error: null, data: { id } };
  });
}

export async function updateFee(
  id: string,
  input: FeeInput,
): Promise<ActionResult<{ id: string }>> {
  return db.$transaction(async (tx) => {
    const fee = await tx.studentFee.findUnique({ where: { studentId: id }, select: { id: true } });
    if (!fee) return failure("Student fee was not found.");

    await tx.$queryRaw`SELECT id FROM "StudentFee" WHERE id = ${fee.id}::uuid FOR UPDATE`;

    const payments = await tx.payment.aggregate({
      where: { studentFeeId: fee.id },
      _sum: { amount: true },
    });
    if (new Prisma.Decimal(input.amount).lessThan(payments._sum.amount ?? 0))
      return failure("Fee cannot be less than the amount already paid.", "amount");

    await tx.studentFee.update({
      where: { id: fee.id },
      data: { amount: input.amount, dueDate: new Date(`${input.dueDate}T00:00:00Z`) },
    });
    return { error: null, data: { id } };
  });
}

export async function createPayment(
  id: string,
  staffId: string,
  input: PaymentInput,
): Promise<ActionResult<{ id: string }>> {
  return db.$transaction(async (tx) => {
    const [fee] = await tx.$queryRaw<
      { id: string; amount: Prisma.Decimal }[]
    >`SELECT id, amount FROM "StudentFee" WHERE "studentId" = ${id}::uuid FOR UPDATE`;
    if (!fee) return failure("Student fee was not found.");

    const payments = await tx.payment.aggregate({
      where: { studentFeeId: fee.id },
      _sum: { amount: true },
    });
    if (new Prisma.Decimal(input.amount).greaterThan(fee.amount.minus(payments._sum.amount ?? 0)))
      return failure("Amount exceeds the outstanding balance.", "amount");

    const payment = await tx.payment.create({
      data: {
        studentFeeId: fee.id,
        amount: input.amount,
        paidOn: new Date(`${input.paidOn}T00:00:00Z`),
        reference: input.reference,
        recordedById: staffId,
      },
    });
    return { error: null, data: { id: payment.id } };
  });
}

export async function setResultsPublished(
  id: string,
  staffId: string,
  publish: boolean,
): Promise<ActionResult<{ id: string }>> {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Student" WHERE id=${id}::uuid FOR UPDATE`;
    const student = await tx.student.findUnique({
      where: { id },
      select: { id: true, grades: { where: currentGradeWhere(id), select: { id: true }, take: 1 } },
    });
    if (!student) return failure("Student was not found.");

    if (publish && !student.grades.length) return failure("Add a grade before publishing results.");

    await tx.student.update({
      where: { id },
      data: {
        resultsPublishedAt: publish ? new Date() : null,
        resultsPublishedById: publish ? staffId : null,
      },
    });
    return { error: null, data: { id } };
  });
}
