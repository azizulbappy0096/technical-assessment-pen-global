"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/features/auth/access";
import {
  detailsContract,
  feeContract,
  paymentContract,
  type DetailsInput,
  type FeeInput,
  type PaymentInput,
} from "@/features/staff/students/contracts";
import {
  createPayment,
  setResultsPublished,
  updateDetails,
  updateFee,
} from "@/features/staff/students/student-records";
import { Prisma } from "@/generated/prisma/client";
import { failure, type ActionResult } from "@/lib/action-result";
import { isUuid } from "@/lib/identifiers";
import { formatValidationError } from "@/lib/errors";

const refresh = (id: string) => {
  revalidatePath(`/staff/students/${id}`);
  revalidatePath("/staff", "layout");
  revalidatePath("/student", "layout");
};

export async function saveDetails(
  id: string,
  values: DetailsInput,
): Promise<ActionResult<{ id: string }>> {
  await requireRole("STAFF");

  if (!isUuid(id)) return failure("Invalid student record.");

  const parsed = detailsContract.safeParse(values);
  if (!parsed.success) return { error: formatValidationError(parsed.error), data: null };

  const result = await updateDetails(id, parsed.data);
  if (result.error !== null) return result;
  refresh(id);
  return result;
}

export async function saveFee(id: string, values: FeeInput): Promise<ActionResult<{ id: string }>> {
  await requireRole("STAFF");

  if (!isUuid(id)) return failure("Invalid student record.");

  const parsed = feeContract.safeParse(values);
  if (!parsed.success) return { error: formatValidationError(parsed.error), data: null };

  const result = await updateFee(id, parsed.data);
  if (result.error !== null) return result;
  refresh(id);
  return result;
}

export async function savePayment(
  id: string,
  values: PaymentInput,
): Promise<ActionResult<{ id: string }>> {
  const staff = await requireRole("STAFF");

  if (!isUuid(id)) return failure("Invalid student record.");

  const parsed = paymentContract.safeParse(values);
  if (!parsed.success) return { error: formatValidationError(parsed.error), data: null };

  try {
    const result = await createPayment(id, staff.id, parsed.data);
    if (result.error !== null) return result;
    refresh(id);
    return result;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002" &&
      JSON.stringify(error.meta ?? {}).includes("reference")
    )
      return failure("Payment reference is already used.", "reference");
    throw error;
  }
}

export async function changePublication(
  id: string,
  publish: boolean,
): Promise<ActionResult<{ id: string }>> {
  const staff = await requireRole("STAFF");
  if (!isUuid(id)) return failure("Invalid student record.");
  if (typeof publish !== "boolean") return failure("Invalid publication status.");

  const result = await setResultsPublished(id, staff.id, publish);
  if (result.error !== null) return result;
  refresh(id);
  return result;
}
