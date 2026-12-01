"use client";

import { Save, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { changeGrade } from "@/app/staff/assessments/[id]/actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { showFormErrors } from "@/lib/errors";

export function GradeForm({
  id,
  studentId,
  name,
  initial,
}: {
  id: string;
  studentId: string;
  name: string;
  initial: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isDirty },
  } = useForm<{ mark: string }>({ defaultValues: { mark: initial ?? "" } });

  function save(value: string | null) {
    clearErrors();
    setNotice("");
    startTransition(async () => {
      const result = await changeGrade(id, studentId, value, initial);
      if (result.error) showFormErrors(result.error, setError);
      else {
        reset({ mark: value ?? "" });
        setOpen(false);
        setNotice("Saved.");
      }
    });
  }

  return (
    <div className="space-y-1">
      <form className="flex flex-wrap gap-1" onSubmit={handleSubmit(({ mark }) => save(mark))}>
        <Input
          type="number"
          min="0"
          max="100"
          step=".01"
          required
          aria-label={"Mark for " + name}
          className="w-20"
          {...register("mark")}
        />
        <Button
          type="submit"
          size="icon"
          className="size-10"
          disabled={pending || !isDirty}
          aria-label={"Save mark for " + name}
          title={"Save mark for " + name}
        >
          <Save aria-hidden="true" />
        </Button>
        {initial !== null && (
          <Dialog
            title="Remove grade?"
            description={"Removing the mark for " + name + " also withholds their results."}
            open={open}
            onOpenChange={setOpen}
            trigger={
              <Button
                variant="outline"
                size="icon"
                className="size-10 text-destructive"
                type="button"
                disabled={pending}
                aria-label={"Remove mark for " + name}
                title={"Remove mark for " + name}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            }
          >
            <div className="flex justify-end gap-2 p-4">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" disabled={pending} onClick={() => save(null)}>
                Remove grade
              </Button>
            </div>
            {(errors.mark || errors.root) && (
              <p role="alert" className="p-3 text-destructive">
                {errors.mark?.message || errors.root?.message}
              </p>
            )}
          </Dialog>
        )}
      </form>
      {(errors.mark || errors.root) && (
        <p role="alert" className="text-destructive">
          {errors.mark?.message || errors.root?.message}
        </p>
      )}
      <span role="status" className="text-xs text-muted-foreground">
        {isDirty ? "Unsaved mark" : notice}
      </span>
    </div>
  );
}
