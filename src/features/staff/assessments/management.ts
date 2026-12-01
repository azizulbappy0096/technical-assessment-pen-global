import "server-only";
import { parseRegistryDeadline } from "@/lib/formatters";

import { Prisma } from "@/generated/prisma/client";
import { failure, type ActionResult } from "@/lib/action-result";
import { db } from "@/lib/db";
import { pageOffset } from "@/lib/query-params";

import type { AssessmentInput } from "./contracts";

export async function getAssessmentRecord(
  id: string,
  search: string,
  status: string,
  page: number,
) {
  const assessment = await db.assessment.findUnique({
    where: { id },
    include: {
      module: { include: { programme: true } },
      academicYear: true,
      _count: { select: { submissions: true, grades: true } },
    },
  });
  if (!assessment) return null;

  const limit = 10;
  const trimmedSearch = search.trim();

  const [stats] = await db.$queryRaw<
    {
      eligible: number;
      submitted: number;
      late: number;
      graded: number;
      total: number;
      ids: string[];
    }[]
  >`
    WITH roster AS (
      SELECT
        s.id,
        COALESCE(u.name, '') AS name,
        COALESCE(s."studentNumber", '') AS "studentNumber",
        (g.id IS NOT NULL) AS graded,
        CASE
          WHEN sub.id IS NULL THEN 'Missing'
          WHEN sub."firstSubmittedAt" > ${assessment.deadline} THEN 'Late'
          ELSE 'On time'
        END AS state
      FROM "Student" s
      JOIN "User" u ON u.id = s."userId"
      LEFT JOIN "Submission" sub
        ON sub."studentId" = s.id AND sub."assessmentId" = ${id}::uuid
      LEFT JOIN "Grade" g
        ON g."studentId" = s.id AND g."assessmentId" = ${id}::uuid
      WHERE s.status = 'ENROLLED'
        AND s."programmeId" = ${assessment.module.programmeId}::uuid
        AND s."academicYearId" = ${assessment.academicYearId}::uuid
    ),
    filtered AS (
      SELECT
        id,
        ROW_NUMBER() OVER (ORDER BY name ASC, "studentNumber" ASC) AS rn
      FROM roster
      WHERE (${status} = '' OR state = ${status})
        AND (
          ${trimmedSearch} = ''
          OR strpos(lower(name || ' ' || "studentNumber"), lower(${trimmedSearch})) > 0
        )
    ),
    counts AS (
      SELECT
        count(*)::int AS eligible,
        (count(*) FILTER (WHERE state <> 'Missing'))::int AS submitted,
        (count(*) FILTER (WHERE state = 'Late'))::int AS late,
        (count(*) FILTER (WHERE graded))::int AS graded,
        (SELECT count(*)::int FROM filtered) AS total
      FROM roster
    )
    SELECT
      c.*,
      COALESCE(
        (
          SELECT array_agg(f.id ORDER BY f.rn)
          FROM filtered f
          WHERE f.rn > GREATEST(0, (LEAST(${page}, GREATEST(1, CEIL(c.total::numeric / ${limit})::int)) - 1) * ${limit})
            AND f.rn <= GREATEST(1, LEAST(${page}, GREATEST(1, CEIL(c.total::numeric / ${limit})::int))) * ${limit}
        ),
        ARRAY[]::uuid[]
      ) AS ids
    FROM counts c
  `;

  const offset = pageOffset(page, stats.total, limit);

  const rawItems =
    stats.ids.length === 0
      ? []
      : await db.student.findMany({
          where: { id: { in: stats.ids } },
          select: {
            id: true,
            studentNumber: true,
            user: { select: { name: true } },
            resultsPublishedAt: true,
            grades: { where: { assessmentId: id }, select: { mark: true } },
            submissions: {
              where: { assessmentId: id },
              select: {
                id: true,
                originalFilename: true,
                firstSubmittedAt: true,
                lastSubmittedAt: true,
                fileSize: true,
              },
            },
          },
        });

  // Preserve the exact SQL sort order
  const orderMap = new Map(stats.ids.map((studentId, index) => [studentId, index]));
  const items = rawItems.sort((a, b) => orderMap.get(a.id)! - orderMap.get(b.id)!);

  const { ids: _ids, ...summary } = stats;

  return {
    assessment,
    students: { items, paging: { limit, offset, total: summary.total } },
    summary,
  };
}

async function lockAssessment(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT id FROM "Assessment" WHERE id=${id}::uuid FOR UPDATE`;
  return tx.assessment.findUnique({
    where: { id },
    include: { _count: { select: { grades: true, submissions: true } } },
  });
}

export async function manageAssessment(
  id: string,
  change: "close" | "delete" | AssessmentInput,
): Promise<ActionResult<{ id: string }>> {
  return db.$transaction(async (tx) => {
    const item = await lockAssessment(tx, id);
    if (!item) return failure("Assessment is unavailable.");
    const hasWork = !!(item._count.grades || item._count.submissions);
    if (change === "close") {
      if (!item.closedAt)
        await tx.assessment.update({ where: { id }, data: { closedAt: new Date() } });
    } else if (change === "delete") {
      if (hasWork) return failure("An assessment with grades or submissions must be retained.");
      await tx.assessment.delete({ where: { id } });
    } else {
      const deadline = parseRegistryDeadline(change.deadlineDate, change.deadlineTime);
      const sameMinute =
        Math.floor(item.deadline.getTime() / 60000) === Math.floor(deadline.getTime() / 60000);
      if (
        hasWork &&
        (!sameMinute ||
          change.moduleId !== item.moduleId ||
          change.academicYearId !== item.academicYearId)
      )
        return failure("Only the title can change once academic work exists.");
      if (!hasWork) {
        const [module, year] = await Promise.all([
          tx.module.findFirst({ where: { id: change.moduleId, programme: { isActive: true } } }),
          tx.academicYear.findUnique({ where: { id: change.academicYearId } }),
        ]);
        if (!module || !year) return failure("Choose an available module and year.");
      }
      await tx.assessment.update({
        where: { id },
        data: {
          title: change.title,
          deadline: sameMinute ? item.deadline : deadline,
          moduleId: change.moduleId,
          academicYearId: change.academicYearId,
        },
      });
    }
    return { error: null, data: { id } };
  });
}

export async function recordGrade(
  assessmentId: string,
  studentId: string,
  staffId: string,
  mark: string | null,
  previous: string | null,
): Promise<ActionResult<{ id: string }>> {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Assessment" WHERE id=${assessmentId}::uuid FOR SHARE`;
    await tx.$queryRaw`SELECT id FROM "Student" WHERE id=${studentId}::uuid FOR UPDATE`;
    const student = await tx.student.findUnique({
      where: { id: studentId },
      select: { status: true, programmeId: true, academicYearId: true },
    });
    if (student?.status !== "ENROLLED") return failure("Student is ineligible.");
    const item = await tx.assessment.findFirst({
      where: {
        id: assessmentId,
        academicYearId: student.academicYearId,
        module: { programmeId: student.programmeId },
      },
      select: { id: true },
    });
    if (!item) return failure("Assessment is unavailable for this student.");
    const pair = { studentId, assessmentId };
    const where = { studentId_assessmentId: pair };
    const existing = await tx.grade.findUnique({ where, select: { mark: true } });
    const current = existing?.mark.toString() ?? null;
    const next = mark === null ? null : new Prisma.Decimal(mark).toString();
    if (next === current) return { data: { id: studentId }, error: null };
    if (previous !== current) return failure("This mark changed. Refresh before editing it.");
    if (next === null) await tx.grade.delete({ where });
    else
      await tx.grade.upsert({
        where,
        create: { ...pair, mark: next, gradedById: staffId },
        update: { mark: next, gradedById: staffId },
      });
    await tx.student.update({
      where: { id: studentId },
      data: { resultsPublishedAt: null, resultsPublishedById: null },
    });
    return { data: { id: studentId }, error: null };
  });
}
