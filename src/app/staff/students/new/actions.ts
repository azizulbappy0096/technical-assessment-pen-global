"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/features/auth/access";
import { enrolmentContract, type EnrolmentInput } from "@/features/staff/students/contracts";
import { createEnrolment, isUniqueEmailError } from "@/features/staff/students/enrolment";
import { failure, type ActionResult } from "@/lib/action-result";
import { formatValidationError } from "@/lib/errors";

export type EnrolmentState = ActionResult<{ studentNumber: string; email: string }>;

export async function enrolStudent(values: EnrolmentInput): Promise<EnrolmentState> {
  await requireRole("STAFF");

  const parsed = enrolmentContract.safeParse(values);
  if (!parsed.success) {
    return { error: formatValidationError(parsed.error), data: null };
  }

  try {
    const result = await createEnrolment(parsed.data);
    if (result.error) return result;

    revalidatePath("/staff", "layout");
    return { error: null, data: result.data };
  } catch (error) {
    if (isUniqueEmailError(error)) return failure("This email address is already in use.", "email");
    throw error;
  }
}
