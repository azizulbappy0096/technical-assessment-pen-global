import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { assessmentSearch } from "@/features/student/assessments/student-assessments";
import { pageOffset } from "@/lib/query-params";
import { db } from "@/lib/db";

import { getStudentProfile } from "..";

async function publishedGradeFilter(search: string) {
  const student = await getStudentProfile();
  if (!student?.resultsPublishedAt) return null;

  return {
    studentId: student.id,
    student: { resultsPublishedAt: { not: null } },
    assessment: {
      ...assessmentSearch(search),
      academicYearId: student.academicYearId,
      module: { programmeId: student.programmeId },
    },
  };
}

export async function getPublishedGradeSummary() {
  const where = await publishedGradeFilter("");
  if (!where) return { average: null, count: 0 };
  const { _avg, _count } = await db.grade.aggregate({
    where,
    _avg: { mark: true },
    _count: { _all: true },
  });
  return { average: _avg.mark?.toNumber() ?? null, count: _count._all };
}

export async function getPublishedGrades(search: string, page: number) {
  const limit = 10;
  const where = await publishedGradeFilter(search);
  if (!where) return { items: [], paging: { limit, offset: 0, total: 0 } };

  const total = await db.grade.count({ where });
  const offset = pageOffset(page, total, limit);

  const items = await db.grade.findMany({
    where,
    skip: offset,
    take: limit,
    select: {
      id: true,
      mark: true,
      assessmentId: true,
      assessment: { select: { title: true, module: { select: { code: true } } } },
    },
    orderBy: [{ assessment: { title: "asc" } }, { id: "asc" }],
  });

  return { items, paging: { limit, offset, total } };
}
