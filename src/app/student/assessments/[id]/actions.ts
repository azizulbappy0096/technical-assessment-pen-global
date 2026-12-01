"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/features/auth/access";
import { submitFile } from "@/features/student/assessments/submissions";
import { failure } from "@/lib/action-result";
import { isUuid } from "@/lib/identifiers";

export async function uploadSubmission(id: string, data: FormData) {
  const user = await requireRole("STUDENT");
  if (!isUuid(id) || !(data instanceof FormData)) return failure("Invalid submission.");

  const file = data.get("file");
  if (!(file instanceof File)) return failure("Choose a file.", "file");

  const result = await submitFile(user.id, id, file);
  if (!result.error) {
    revalidatePath("/student", "layout");
    revalidatePath("/staff/assessments", "layout");
  }
  return result;
}
