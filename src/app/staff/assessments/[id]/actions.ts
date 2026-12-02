"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireRole } from "@/features/auth/access";
import { assessmentContract, type AssessmentInput } from "@/features/staff/assessments/contracts";
import { manageAssessment, recordGrade } from "@/features/staff/assessments/management";
import { failure } from "@/lib/action-result";
import { isUuid } from "@/lib/identifiers";
import { formatValidationError } from "@/lib/errors";

function refresh() {
  revalidatePath("/staff", "layout");
  revalidatePath("/student", "layout");
}

export async function changeAssessment(
  id: string,
  change: "close" | "delete" | "open" | AssessmentInput,
) {
  await requireRole("STAFF");
  if (!isUuid(id)) return failure("Invalid assessment.");

  const parsed = z
    .union([z.literal("close"), z.literal("delete"), z.literal("open"), assessmentContract])
    .safeParse(change);
  if (!parsed.success) return { data: null, error: formatValidationError(parsed.error) };

  const result = await manageAssessment(id, parsed.data);
  if (result.error) return result;

  if (change === "delete") redirect("/staff/assessments");
  refresh();
  return result;
}

export async function changeGrade(
  id: string,
  studentId: string,
  mark: string | null,
  previous: string | null,
) {
  const staff = await requireRole("STAFF");

  if (!isUuid(id) || !isUuid(studentId)) return failure("Invalid student or assessment.");
  const grade = z
    .string()
    .regex(/^\d{1,3}(\.\d{1,2})?$/)
    .refine((value) => Number(value) <= 100)
    .nullable();

  if (!grade.safeParse(mark).success || !grade.safeParse(previous).success)
    return failure("Enter a mark from 0 to 100 with up to two decimal places.", "mark");

  const result = await recordGrade(id, studentId, staff.id, mark, previous);
  if (!result.error) refresh();
  return result;
}
