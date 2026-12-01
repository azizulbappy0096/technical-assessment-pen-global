import "server-only";

import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { getStudentProfile } from "..";
import { pageOffset } from "@/lib/query-params";

export function assessmentSearch(search: string): Prisma.AssessmentWhereInput {
  if (!search) return {};
  const contains = { contains: search, mode: "insensitive" as const };
  return {
    OR: [{ title: contains }, { module: { code: contains } }, { module: { title: contains } }],
  };
}

export async function getStudentAssessments() {
  const student = await getStudentProfile();
  if (!student || student.status !== "ENROLLED") return { pendingCount: 0, next: null };

  const pending = {
    academicYearId: student.academicYearId,
    module: { programmeId: student.programmeId },
    closedAt: null,
    submissions: { none: { studentId: student.id } },
  };
  const [pendingCount, next] = await Promise.all([
    db.assessment.count({ where: pending }),
    db.assessment.findFirst({
      where: { ...pending, deadline: { gt: new Date() } },
      orderBy: [{ deadline: "asc" }, { id: "desc" }],
      select: { id: true, title: true, deadline: true, module: { select: { code: true } } },
    }),
  ]);
  return { pendingCount, next };
}

export async function getStudentAssessment(id: string) {
  const student = await getStudentProfile();
  if (!student || student.status !== "ENROLLED") return null;
  return db.assessment.findFirst({
    where: {
      id,
      academicYearId: student.academicYearId,
      module: { programmeId: student.programmeId },
    },
    select: {
      id: true,
      title: true,
      closedAt: true,
      deadline: true,
      module: { select: { code: true, title: true } },
      submissions: {
        where: { studentId: student.id },
        select: {
          id: true,
          originalFilename: true,
          fileSize: true,
          firstSubmittedAt: true,
          lastSubmittedAt: true,
        },
      },
    },
  });
}

export async function getStudentAssessmentDirectory(search: string, page: number) {
  const student = await getStudentProfile();
  const limit = 10;
  if (!student || student.status !== "ENROLLED")
    return {
      student,
      next: null,
      assessments: { items: [], paging: { limit, offset: 0, total: 0 } },
    };
  const enrolment = {
    academicYearId: student.academicYearId,
    module: { programmeId: student.programmeId },
  };
  const where = { ...assessmentSearch(search), ...enrolment };
  const [total, next] = await Promise.all([
    db.assessment.count({ where }),
    db.assessment.findFirst({
      where: {
        ...enrolment,
        closedAt: null,
        deadline: { gt: new Date() },
        submissions: { none: { studentId: student.id } },
      },
      orderBy: [{ deadline: "asc" }, { id: "desc" }],
      select: { id: true, title: true, deadline: true },
    }),
  ]);
  const offset = pageOffset(page, total, limit);
  const items = await db.assessment.findMany({
    where,
    skip: offset,
    take: limit,
    orderBy: [{ deadline: "desc" }, { id: "asc" }],
    select: {
      id: true,
      title: true,
      closedAt: true,
      deadline: true,
      module: { select: { code: true, title: true } },
      submissions: { where: { studentId: student.id }, select: { firstSubmittedAt: true } },
    },
  });
  return { student, next, assessments: { items, paging: { limit, offset, total } } };
}

export function submissionStatus(deadline: Date, firstSubmittedAt?: Date, closedAt?: Date | null) {
  if (firstSubmittedAt) return firstSubmittedAt >= deadline ? "Submitted late" : "Submitted";
  if (closedAt) return "Closed";
  return deadline <= new Date() ? "Late submission available" : "Open";
}
