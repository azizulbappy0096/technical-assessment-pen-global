import "server-only";
import { assessmentSearch } from "@/features/student/assessments/student-assessments";
import { db } from "@/lib/db";
import { getStudentProfile } from "../";

export async function getPublishedGradeSummary() {
  const student = await getStudentProfile();
  if (!student?.resultsPublishedAt) return { average: null, count: 0 };

  const where = {
    studentId: student.id,
    student: { resultsPublishedAt: { not: null } },
    assessment: {
      ...assessmentSearch(""),
      academicYearId: student.academicYearId,
      module: { programmeId: student.programmeId },
    },
  };

  const { _avg, _count } = await db.grade.aggregate({
    where,
    _avg: { mark: true },
    _count: { _all: true },
  });
  return { average: _avg.mark?.toNumber() ?? null, count: _count._all };
}
