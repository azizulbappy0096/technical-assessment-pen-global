"use client";

import { formatCurrency } from "@/lib/formatters";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { enrolStudent, type EnrolmentState } from "@/app/staff/students/new/actions";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Select } from "@/components/ui/select";
import { showFormErrors } from "@/lib/errors";

import { enrolmentContract, type EnrolmentInput } from "../contracts";

type Options = {
  programmes: { id: string; name: string; code: string; defaultFee: string }[];
  years: { id: string; label: string }[];
};

export function EnrolmentForm({ programmes, years }: Options) {
  const [credentials, setCredentials] = useState<
    NonNullable<EnrolmentState["data"]> & { password: string }
  >();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors },
  } = useForm<EnrolmentInput>({
    resolver: zodResolver(enrolmentContract),
    defaultValues: {
      name: "",
      email: "",
      dateOfBirth: "",
      programmeId: "",
      academicYearId: years[0]?.id ?? "",
      status: "ENROLLED",
      dueDate: "",
      password: "",
    },
  });
  const programmeId = useWatch({ control, name: "programmeId" });
  const fee = programmes.find((programme) => programme.id === programmeId)?.defaultFee;

  const [isSubmitting, startTransition] = useTransition();

  async function submit(values: EnrolmentInput) {
    const result = await enrolStudent(values);
    if (result.data) {
      setCredentials({ ...result.data, password: values.password });
      return;
    }
    if (result.error) showFormErrors(result.error, setError);
  }

  if (credentials) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Student enrolled</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            Pass these login details to the student securely. The initial password is shown only on
            this screen.
          </p>
          <dl className="grid gap-3 rounded-md bg-muted p-4 text-sm">
            <div>
              <dt className="font-semibold">Student number</dt>
              <dd className="break-all">{credentials.studentNumber}</dd>
            </div>
            <div>
              <dt className="font-semibold">Email</dt>
              <dd className="break-all">{credentials.email}</dd>
            </div>
            <div>
              <dt className="font-semibold">Initial password</dt>
              <dd className="break-all font-mono">{credentials.password}</dd>
            </div>
          </dl>
          <p className="text-sm text-muted-foreground">
            Keep these details private. Leaving or refreshing this page clears the displayed
            password.
          </p>
          <Link
            href="/staff/students"
            className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 font-semibold text-primary-foreground"
          >
            Back to students
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <form
      onSubmit={handleSubmit((values) => startTransition(() => submit(values)))}
      noValidate
      className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(18rem,1fr)]"
    >
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle>Student details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.name} className="gap-1.5">
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input
              {...register("name")}
              id="name"
              className="h-11"
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
            {errors.name && <FieldError id="name-error" errors={[errors.name]} />}
          </Field>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email address</FieldLabel>
            <Input
              type="email"
              id="email"
              {...register("email")}
              aria-invalid={!!errors.email}
              aria-describedby="student-email-hint"
            />
            <p id="student-email-hint" className="text-xs text-muted-foreground">
              Leave blank to generate a student login email.
            </p>
            {errors.email && <FieldError errors={[errors.email]} />}
          </Field>
          <Field data-invalid={!!errors.dateOfBirth} className="gap-1.5">
            <FieldLabel htmlFor="dateOfBirth">Date of birth</FieldLabel>
            <Input
              {...register("dateOfBirth")}
              id="dateOfBirth"
              type="date"
              className="h-11"
              aria-invalid={!!errors.dateOfBirth}
              aria-describedby={errors.dateOfBirth ? "dateOfBirth-error" : undefined}
            />
            {errors.dateOfBirth && (
              <FieldError id="dateOfBirth-error" errors={[errors.dateOfBirth]} />
            )}
          </Field>
          <Field data-invalid={!!errors.programmeId} className="gap-1.5">
            <FieldLabel htmlFor="programmeId">Programme</FieldLabel>
            <SearchableSelect
              id="programmeId"
              label="Search programme"
              choices={programmes.map((programme) => ({
                value: programme.id,
                label: programme.name + " · " + programme.code,
              }))}
              onChange={(value) => setValue("programmeId", value, { shouldValidate: true })}
            />
            {errors.programmeId && (
              <FieldError id="programmeId-error" errors={[errors.programmeId]} />
            )}
          </Field>
          <Field data-invalid={!!errors.academicYearId} className="gap-1.5">
            <FieldLabel htmlFor="academicYearId">Academic year</FieldLabel>
            <Select
              {...register("academicYearId")}
              id="academicYearId"
              className="w-full"
              aria-invalid={!!errors.academicYearId}
              aria-describedby={errors.academicYearId ? "academicYearId-error" : undefined}
            >
              <option value="">Select academic year</option>
              {years.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.label}
                </option>
              ))}
            </Select>
            {errors.academicYearId && (
              <FieldError id="academicYearId-error" errors={[errors.academicYearId]} />
            )}
          </Field>
          <Field data-invalid={!!errors.status} className="gap-1.5">
            <FieldLabel htmlFor="status">Enrolment status</FieldLabel>
            <Select
              {...register("status")}
              id="status"
              className="w-full"
              aria-invalid={!!errors.status}
              aria-describedby={errors.status ? "status-error" : undefined}
            >
              <option value="ENROLLED">Enrolled</option>
              <option value="DEFERRED">Deferred</option>
              <option value="WITHDRAWN">Withdrawn</option>
              <option value="COMPLETED">Completed</option>
            </Select>
            {errors.status && <FieldError id="status-error" errors={[errors.status]} />}
          </Field>
          <Field data-invalid={!!errors.dueDate} className="gap-1.5">
            <FieldLabel htmlFor="dueDate">Fee due date</FieldLabel>
            <Input
              {...register("dueDate")}
              id="dueDate"
              type="date"
              className="h-11"
              aria-invalid={!!errors.dueDate}
              aria-describedby={errors.dueDate ? "dueDate-error" : undefined}
            />
            {errors.dueDate && <FieldError id="dueDate-error" errors={[errors.dueDate]} />}
          </Field>
          <Field data-invalid={!!errors.password} className="gap-1.5">
            <FieldLabel htmlFor="password">Initial password</FieldLabel>
            <Input
              {...register("password")}
              id="password"
              type="password"
              autoComplete="new-password"
              className="h-11"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : "password-help"}
            />
            <p id="password-help" className="text-xs text-muted-foreground">
              Provide this to the student securely.
            </p>
            {errors.password && <FieldError id="password-error" errors={[errors.password]} />}
          </Field>
          {errors.root && (
            <Alert variant="destructive" className="sm:col-span-2">
              <AlertDescription>{errors.root.message}</AlertDescription>
            </Alert>
          )}
          <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
            <Link
              href="/staff/students"
              className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold"
            >
              Cancel
            </Link>
            <Button
              type="submit"
              disabled={isSubmitting || !programmes.length || !years.length}
              className="min-h-11 px-4"
            >
              {isSubmitting ? "Enrolling…" : "Enrol student"}
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle>Enrolment summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Alert role="note">
            <AlertTitle>Student ID</AlertTitle>
            <AlertDescription>
              The Registry generates the student ID when you save.
            </AlertDescription>
          </Alert>
          <Alert role="note">
            <AlertTitle>Programme fee</AlertTitle>
            <AlertDescription>
              {fee ? formatCurrency(fee) : "Select a programme to see its assigned fee."}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </form>
  );
}
