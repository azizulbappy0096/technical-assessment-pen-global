import { z } from "zod";

import { calendarDate } from "@/features/staff/students/contracts";

export const assessmentContract = z.object({
  title: z.string().trim().min(1, "Enter an assessment title.").max(150),
  moduleId: z.uuid("Select a module."),
  academicYearId: z.uuid("Select an academic year."),
  deadlineDate: calendarDate,
  deadlineTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a valid time."),
});

export type AssessmentInput = z.infer<typeof assessmentContract>;
