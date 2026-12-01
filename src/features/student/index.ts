import { db } from "@/lib/db";
import { cache } from "react";

import { requireRole } from "@/features/auth/access";

export const getStudentProfile = cache(async () => {
  const user = await requireRole("STUDENT");

  return db.student.findUnique({
    where: { userId: user.id },
    select: {
      id: true,
      studentNumber: true,
      status: true,
      programmeId: true,
      academicYearId: true,
      resultsPublishedAt: true,
      programme: { select: { name: true } },
      academicYear: { select: { label: true } },
      user: { select: { name: true } },
    },
  });
});
