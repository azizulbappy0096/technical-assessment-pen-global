import { registryToday } from "@/lib/formatters";
import { z } from "zod";

export const calendarDate = z.iso.date().refine((value) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().startsWith(value);
}, "Enter a valid date.");

export const enrolmentContract = z.object({
  email: z
    .union([z.literal(""), z.string().trim().toLowerCase().max(254).pipe(z.email())])
    .optional(),
  name: z.string().trim().min(1, "Enter a full name.").max(150),
  dateOfBirth: calendarDate.refine(
    (value) => value < registryToday().toISOString().slice(0, 10),
    "Date of birth must be before today.",
  ),
  programmeId: z.uuid("Select a programme."),
  academicYearId: z.uuid("Select an academic year."),
  status: z.enum(["ENROLLED", "DEFERRED", "WITHDRAWN", "COMPLETED"]),
  dueDate: calendarDate,
  password: z.string().min(6, "Use at least 6 characters.").max(128),
});

export type EnrolmentInput = z.infer<typeof enrolmentContract>;

export const detailsContract = enrolmentContract.pick({
  name: true,
  dateOfBirth: true,
  programmeId: true,
  academicYearId: true,
  status: true,
});
export type DetailsInput = z.infer<typeof detailsContract>;

const money = z.string().regex(/^\d{1,10}(\.\d{1,2})?$/, "Enter a valid BDT amount.");
export const feeContract = z.object({
  amount: money.refine((value) => Number(value) > 0, "Fee must be positive."),
  dueDate: calendarDate,
});
export type FeeInput = z.infer<typeof feeContract>;

export const paymentContract = z.object({
  amount: money.refine((value) => Number(value) > 0, "Payment must be positive."),
  paidOn: calendarDate,
  reference: z.string().trim().min(1, "Enter a reference.").max(100),
});
export type PaymentInput = z.infer<typeof paymentContract>;
