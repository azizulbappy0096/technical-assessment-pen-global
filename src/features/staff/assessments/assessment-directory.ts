import "server-only";
import { pageOffset } from "@/lib/query-params";
import { parseRegistryDeadline } from "@/lib/formatters";

import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

import type { AssessmentInput } from "./contracts";

export const ASSESSMENTS_PER_PAGE = 10;

export type AssessmentFilters = { search: string; year: string; programme: string; page: number };

function assessmentSearch(search: string): Prisma.AssessmentWhereInput {
  if (!search) return {};
  const contains = { contains: search, mode: "insensitive" as const };
  return {
    OR: [{ title: contains }, { module: { code: contains } }, { module: { title: contains } }],
  };
}

export async function getStaffAssessments(filters: AssessmentFilters) {
  const where: Prisma.AssessmentWhereInput = {
    ...assessmentSearch(filters.search),
    ...(filters.year && { academicYear: { label: filters.year } }),
    ...(filters.programme && { module: { programme: { code: filters.programme } } }),
  };

  const total = await db.assessment.count({ where });

  const offset = pageOffset(filters.page, total, ASSESSMENTS_PER_PAGE);

  const assessments = await db.assessment.findMany({
    where,
    orderBy: [{ deadline: "asc" }, { id: "desc" }],
    skip: offset,
    take: ASSESSMENTS_PER_PAGE,
    select: {
      id: true,
      title: true,
      deadline: true,
      closedAt: true,
      academicYearId: true,
      module: {
        select: {
          code: true,
          title: true,
          programmeId: true,
          programme: { select: { name: true } },
        },
      },
    },
  });

  const counts = assessments.length
    ? await db.$queryRaw<
        { id: string; studentCount: number; submissionCount: number; lateCount: number }[]
      >`
    SELECT a.id, COUNT(s.id)::int AS "studentCount", COUNT(sub.id)::int AS "submissionCount",
      COUNT(sub.id) FILTER (WHERE sub."firstSubmittedAt" >= a.deadline)::int AS "lateCount"
    FROM "Assessment" a JOIN "Module" m ON m.id=a."moduleId"
    LEFT JOIN "Student" s ON s."programmeId"=m."programmeId" AND s."academicYearId"=a."academicYearId" AND s.status='ENROLLED'
    LEFT JOIN "Submission" sub ON sub."studentId"=s.id AND sub."assessmentId"=a.id
    WHERE a.id::text IN (${Prisma.join(assessments.map((item) => item.id))}) GROUP BY a.id
  `
    : [];
  const byId = new Map(counts.map((count) => [count.id, count]));
  const items = assessments.map((assessment) => {
    const count = byId.get(assessment.id);
    return {
      ...assessment,
      studentCount: count?.studentCount ?? 0,
      submissionCount: count?.submissionCount ?? 0,
      lateCount: count?.lateCount ?? 0,
    };
  });

  return { items, paging: { limit: ASSESSMENTS_PER_PAGE, offset, total } };
}

export async function createAssessment(input: AssessmentInput, staffId: string) {
  const [module, year] = await Promise.all([
    db.module.findUnique({
      where: { id: input.moduleId },
      select: { id: true, programme: { select: { isActive: true } } },
    }),
    db.academicYear.findUnique({ where: { id: input.academicYearId }, select: { id: true } }),
  ]);

  if (!module?.programme.isActive || !year) return null;

  const deadline = parseRegistryDeadline(input.deadlineDate, input.deadlineTime);

  const assessment = await db.assessment.create({
    data: {
      title: input.title,
      moduleId: module.id,
      academicYearId: year.id,
      deadline,
      createdById: staffId,
    },
    select: { id: true },
  });

  return assessment;
}
