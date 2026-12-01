"use client";

import { registryToday, formatCurrency } from "@/lib/formatters";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import {
  saveDetails,
  saveFee,
  savePayment,
  changePublication,
} from "@/app/staff/students/[id]/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Select } from "@/components/ui/select";
import { showFormErrors } from "@/lib/errors";

import {
  detailsContract,
  feeContract,
  paymentContract,
  type DetailsInput,
  type FeeInput,
  type PaymentInput,
} from "../contracts";

const fieldClass = "grid gap-1.5 text-sm font-semibold";
const errorClass = "text-sm font-normal text-destructive";
const footerClass = "flex flex-wrap justify-end gap-2 border-t p-4";

function FormError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className={errorClass}>
      {message}
    </p>
  ) : null;
}

type Options = {
  id: string;
  studentNumber: string;
  name: string;
  details: DetailsInput;
  programmeLabel: string;
  yearLabel: string;
  fee: FeeInput | null;
  paid: string;
  outstanding: string;
  published: boolean;
  hasGrades: boolean;
};

export function DetailsDialog({ id, details, programmeLabel, yearLabel }: Options) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const {
    register,
    setValue,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<DetailsInput>({ resolver: zodResolver(detailsContract), defaultValues: details });

  const [isSubmitting, startTransition] = useTransition();

  async function submit(values: DetailsInput) {
    const result = await saveDetails(id, values);

    if (result.error) {
      showFormErrors(result.error, setError);
    } else {
      setOpen(false);
      router.refresh();
    }
  }

  return (
    <Dialog
      title="Edit student details"
      trigger={<Button variant="outline">Edit details</Button>}
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (value) reset(details);
      }}
    >
      <form onSubmit={handleSubmit((values) => startTransition(() => submit(values)))} noValidate>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <label className={fieldClass}>
            Full name
            <Input className="h-11" {...register("name")} aria-invalid={!!errors.name} />
            <FormError message={errors.name?.message} />
          </label>
          <label className={fieldClass}>
            Date of birth
            <Input
              className="h-11"
              type="date"
              {...register("dateOfBirth")}
              aria-invalid={!!errors.dateOfBirth}
            />
            <FormError message={errors.dateOfBirth?.message} />
          </label>
          <label className={fieldClass}>
            Programme
            <SearchableSelect
              id="programmeId"
              label="Programme"
              endpoint="/api/programmes?use=placement"
              initial={{ value: details.programmeId, label: programmeLabel }}
              invalid={!!errors.programmeId}
              onChange={(item) => {
                setValue("programmeId", item?.value ?? "", { shouldValidate: true });
              }}
            />
            <FormError message={errors.programmeId?.message} />
          </label>
          <label className={fieldClass}>
            Academic year
            <SearchableSelect
              id="academicYearId"
              label="Academic year"
              endpoint="/api/academic-years"
              initial={{ value: details.academicYearId, label: yearLabel }}
              invalid={!!errors.academicYearId}
              onChange={(item) => {
                setValue("academicYearId", item?.value ?? "", { shouldValidate: true });
              }}
            />
            <FormError message={errors.academicYearId?.message} />
          </label>
          <label className={fieldClass}>
            Enrolment status
            <Select className="w-full" {...register("status")} aria-invalid={!!errors.status}>
              <option value="ENROLLED">Enrolled</option>
              <option value="DEFERRED">Deferred</option>
              <option value="WITHDRAWN">Withdrawn</option>
              <option value="COMPLETED">Completed</option>
            </Select>
            <FormError message={errors.status?.message} />
          </label>
          <div className="sm:col-span-2">
            <FormError message={errors.root?.message} />
          </div>
        </div>
        <div className={footerClass}>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            Save changes
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function FeeDialog({ id, fee, paid }: Options & { fee: FeeInput }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<FeeInput>({ resolver: zodResolver(feeContract), defaultValues: fee });

  const [isSubmitting, startTransition] = useTransition();

  async function submit(values: FeeInput) {
    const result = await saveFee(id, values);

    if (result.error) {
      showFormErrors(result.error, setError);
    } else {
      setOpen(false);
      router.refresh();
    }
  }

  return (
    <Dialog
      title="Adjust assigned fee"
      description={`Already paid: ${formatCurrency(paid)}`}
      trigger={<Button variant="outline">Adjust fee</Button>}
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (value) reset(fee);
      }}
    >
      <form onSubmit={handleSubmit((values) => startTransition(() => submit(values)))} noValidate>
        <div className="grid gap-4 p-5">
          <label className={fieldClass}>
            Assigned fee (BDT)
            <Input
              className="h-11"
              type="text"
              inputMode="decimal"
              {...register("amount")}
              aria-invalid={!!errors.amount}
            />
            <FormError message={errors.amount?.message} />
          </label>
          <label className={fieldClass}>
            Due date
            <Input
              className="h-11"
              type="date"
              {...register("dueDate")}
              aria-invalid={!!errors.dueDate}
            />
            <FormError message={errors.dueDate?.message} />
          </label>
          <FormError message={errors.root?.message} />
        </div>
        <div className={footerClass}>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            Save fee
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function PaymentDialog({ id, outstanding }: Options) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const defaults: PaymentInput = {
    amount: "",
    paidOn: registryToday().toISOString().slice(0, 10),
    reference: "",
  };

  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors },
  } = useForm<PaymentInput>({ resolver: zodResolver(paymentContract), defaultValues: defaults });
  const amount = Number(useWatch({ control, name: "amount" }));
  const balanceAfter = Number(outstanding) - amount;

  const [isSubmitting, startTransition] = useTransition();

  async function submit(values: PaymentInput) {
    const result = await savePayment(id, values);
    if (result.error) {
      showFormErrors(result.error, setError);
    } else {
      setOpen(false);
      reset(defaults);
      router.refresh();
    }
  }

  return (
    <Dialog
      title="Record a payment"
      description={`Outstanding balance: ${formatCurrency(outstanding)}`}
      trigger={<Button disabled={Number(outstanding) <= 0}>Record payment</Button>}
      open={open}
      onOpenChange={setOpen}
    >
      <form onSubmit={handleSubmit((values) => startTransition(() => submit(values)))} noValidate>
        <div className="grid gap-4 p-5">
          <label className={fieldClass}>
            Payment amount (BDT)
            <Input
              className="h-11"
              type="text"
              inputMode="decimal"
              {...register("amount")}
              aria-invalid={!!errors.amount}
            />
            <FormError message={errors.amount?.message} />
          </label>
          <label className={fieldClass}>
            Payment date
            <Input
              className="h-11"
              type="date"
              {...register("paidOn")}
              aria-invalid={!!errors.paidOn}
            />
            <FormError message={errors.paidOn?.message} />
          </label>
          <label className={fieldClass}>
            Payment reference
            <Input className="h-11" {...register("reference")} aria-invalid={!!errors.reference} />
            <FormError message={errors.reference?.message} />
          </label>
          {Number.isFinite(amount) && amount > 0 && (
            <p className="text-sm">
              Balance after payment: <strong>{formatCurrency(balanceAfter)}</strong>
            </p>
          )}
          <FormError message={errors.root?.message} />
        </div>
        <div className={footerClass}>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            Save payment
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function PublicationDialog({
  id,
  published,
  hasGrades,
  name,
}: Pick<Options, "id" | "published" | "hasGrades" | "name">) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState("");

  async function submit() {
    setError("");

    const result = await changePublication(id, !published);
    if (result.error) setError(result.error.message);
    else {
      setOpen(false);
      router.refresh();
    }
  }

  if (!published && !hasGrades) return null;

  return (
    <Dialog
      title={published ? "Withhold results?" : "Publish results?"}
      trigger={
        <Button variant={published ? "outline" : "default"}>
          {published ? "Withhold results" : "Publish results"}
        </Button>
      }
      open={open}
      onOpenChange={setOpen}
    >
      <div className="space-y-3 p-5 text-sm">
        <Alert role="note">
          <AlertTitle>
            {(published ? "Withhold results for " : "Publish results for ") + name + "?"}
          </AlertTitle>
          <AlertDescription>
            {published
              ? "The student will no longer see this marksheet until it is published again."
              : "The student will be able to see the currently recorded marksheet."}
          </AlertDescription>
        </Alert>
        <FormError message={error} />
      </div>
      <div className={footerClass}>
        <Button variant="outline" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button disabled={busy} onClick={() => startTransition(submit)}>
          {published ? "Withhold results" : "Publish results"}
        </Button>
      </div>
    </Dialog>
  );
}
