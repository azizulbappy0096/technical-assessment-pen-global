"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { saveAssessment } from "@/app/staff/assessments/new/actions";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { showFormErrors } from "@/lib/errors";

import { assessmentContract, type AssessmentInput } from "../contracts";

type Options = { year: { id: string; label: string } | null };

export function AssessmentForm({ year }: Options) {
  const router = useRouter();
  const {
    register,
    setValue,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AssessmentInput>({
    resolver: zodResolver(assessmentContract),
    defaultValues: {
      title: "",
      moduleId: "",
      academicYearId: year?.id ?? "",
      deadlineDate: "",
      deadlineTime: "",
    },
  });

  const moduleId = useWatch({ control, name: "moduleId" });
  const academicYearId = useWatch({ control, name: "academicYearId" });
  const [isSubmitting, startTransition] = useTransition();

  async function submit(values: AssessmentInput) {
    const result = await saveAssessment(values);
    if (result.data) {
      router.push("/staff/assessments");
      return;
    }
    if (result.error) showFormErrors(result.error, setError);
  }

  return (
    <form
      onSubmit={handleSubmit((values) => startTransition(() => submit(values)))}
      noValidate
      className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(18rem,1fr)]"
    >
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle>Assessment details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.title} className="gap-1.5 sm:col-span-2">
            <FieldLabel htmlFor="title">Assessment title</FieldLabel>
            <Input
              {...register("title")}
              id="title"
              className="h-11"
              maxLength={150}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            {errors.title && <FieldError id="title-error" errors={[errors.title]} />}
          </Field>
          <Field data-invalid={!!errors.moduleId} className="gap-1.5">
            <FieldLabel htmlFor="moduleId">Module</FieldLabel>
            <SearchableSelect
              id="moduleId"
              label="Module"
              endpoint="/api/modules"
              invalid={!!errors.moduleId}
              describedBy={errors.moduleId ? "moduleId-error" : undefined}
              onChange={(item) => {
                setValue("moduleId", item?.value ?? "", { shouldValidate: true });
              }}
            />
            {errors.moduleId && <FieldError id="moduleId-error" errors={[errors.moduleId]} />}
          </Field>
          <Field data-invalid={!!errors.academicYearId} className="gap-1.5">
            <FieldLabel htmlFor="academicYearId">Academic year</FieldLabel>
            <SearchableSelect
              id="academicYearId"
              label="Academic year"
              endpoint="/api/academic-years"
              initial={year && { value: year.id, label: year.label }}
              invalid={!!errors.academicYearId}
              describedBy={errors.academicYearId ? "academicYearId-error" : undefined}
              onChange={(item) => {
                setValue("academicYearId", item?.value ?? "", { shouldValidate: true });
              }}
            />
            {errors.academicYearId && (
              <FieldError id="academicYearId-error" errors={[errors.academicYearId]} />
            )}
          </Field>
          <Field data-invalid={!!errors.deadlineDate} className="gap-1.5">
            <FieldLabel htmlFor="deadlineDate">Deadline date</FieldLabel>
            <Input
              {...register("deadlineDate")}
              id="deadlineDate"
              type="date"
              className="h-11"
              aria-invalid={!!errors.deadlineDate}
              aria-describedby={errors.deadlineDate ? "deadlineDate-error" : undefined}
            />
            {errors.deadlineDate && (
              <FieldError id="deadlineDate-error" errors={[errors.deadlineDate]} />
            )}
          </Field>
          <Field data-invalid={!!errors.deadlineTime} className="gap-1.5">
            <FieldLabel htmlFor="deadlineTime">Deadline time</FieldLabel>
            <Input
              {...register("deadlineTime")}
              id="deadlineTime"
              type="time"
              className="h-11"
              aria-invalid={!!errors.deadlineTime}
              aria-describedby={errors.deadlineTime ? "deadlineTime-error" : "deadline-timezone"}
            />
            <p id="deadline-timezone" className="text-xs text-muted-foreground">
              Registry time (Asia/Dhaka)
            </p>
            {errors.deadlineTime && (
              <FieldError id="deadlineTime-error" errors={[errors.deadlineTime]} />
            )}
          </Field>
          {errors.root && (
            <Alert variant="destructive" className="sm:col-span-2">
              <AlertDescription>{errors.root.message}</AlertDescription>
            </Alert>
          )}
          <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
            <Link
              href="/staff/assessments"
              className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-semibold"
            >
              Cancel
            </Link>
            <Button type="submit" disabled={isSubmitting} className="min-h-11 px-4">
              {isSubmitting ? "Creating…" : "Create assessment"}
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle>Submission rules</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Alert role="note">
            <AlertTitle>Before the deadline</AlertTitle>
            <AlertDescription>
              Students can submit one PDF or DOCX file and replace it before the deadline.
            </AlertDescription>
          </Alert>
          <Alert role="note">
            <AlertTitle>After the deadline</AlertTitle>
            <AlertDescription>
              First submissions are accepted and marked late. Existing submissions stay locked.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </form>
  );
}
