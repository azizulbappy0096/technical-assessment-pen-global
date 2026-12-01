"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/features/auth/access";
import { createAssessment } from "@/features/staff/assessments/assessment-directory";
import { assessmentContract, type AssessmentInput } from "@/features/staff/assessments/contracts";
import { failure, type ActionResult } from "@/lib/action-result";
import { formatValidationError } from "@/lib/errors";

export type CreateAssessmentState = ActionResult<{ id: string }>;

export async function saveAssessment(values: AssessmentInput): Promise<CreateAssessmentState> {
  const staff = await requireRole("STAFF");

  const parsed = assessmentContract.safeParse(values);
  if (!parsed.success) return { error: formatValidationError(parsed.error), data: null };

  const assessment = await createAssessment(parsed.data, staff.id);
  if (!assessment) return failure("Select an available module and academic year.");

  revalidatePath("/staff/assessments");
  revalidatePath("/staff");
  revalidatePath("/student", "layout");
  return { error: null, data: assessment };
}
