"use client";

import { useId, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { uploadSubmission } from "@/app/student/assessments/[id]/actions";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { showFormErrors } from "@/lib/errors";

export function UploadForm({ id, replacing }: { id: string; replacing: boolean }) {
  const fieldId = useId();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState("");
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<{ file: FileList }>();

  const selected = useWatch({ control, name: "file" })?.[0];

  return (
    <form
      className="grid gap-3"
      onSubmit={handleSubmit((values) =>
        startTransition(async () => {
          setNotice("");
          const data = new FormData();
          data.set("file", values.file[0]);
          const result = await uploadSubmission(id, data);
          if (result.error) showFormErrors(result.error, setError);
          else {
            reset();
            setNotice("Submission saved.");
          }
        }),
      )}
    >
      <label
        htmlFor={fieldId}
        className="relative flex min-h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-input bg-muted/40 p-5 text-center focus-within:ring-2 focus-within:ring-ring"
      >
        <Upload aria-hidden="true" className="mb-1 size-8 rounded bg-secondary p-2 text-primary" />
        <strong className="max-w-full break-all">
          {selected?.name || (replacing ? "Select a replacement file" : "Select your file")}
        </strong>
        <span className="text-sm text-muted-foreground">PDF or DOCX · up to 10 MiB</span>
        <span className="rounded-md border border-input bg-card px-3 py-2 font-semibold">
          Browse files
        </span>
        <input
          className="sr-only"
          id={fieldId}
          type="file"
          accept=".pdf,.docx"
          disabled={pending}
          aria-invalid={!!errors.file}
          {...register("file", {
            validate: (files) =>
              (files?.[0]?.size > 0 && files[0].size <= 10485760) ||
              "Choose a non-empty file up to 10 MiB.",
          })}
        />
      </label>
      {(errors.file || errors.root) && (
        <Alert variant="destructive">
          <AlertDescription>{errors.file?.message || errors.root?.message}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" disabled={pending} className="justify-self-end">
        {pending ? "Uploading…" : replacing ? "Replace file" : "Submit file"}
      </Button>
      {notice && <p role="status">{notice}</p>}
    </form>
  );
}
