import "server-only";

import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { getStudentProfile } from "..";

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
