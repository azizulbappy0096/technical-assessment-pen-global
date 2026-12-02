"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Menu } from "@base-ui/react/menu";
import { ChevronDown } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { changeAssessment } from "@/app/staff/assessments/[id]/actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { showFormErrors } from "@/lib/errors";

import { assessmentContract, type AssessmentInput } from "../contracts";

export function ManageAssessment({
  id,
  defaults,
  locked,
  closed,
  moduleLabel,
  yearLabel,
}: {
  id: string;
  defaults: AssessmentInput;
  locked: boolean;
  closed: boolean;
  moduleLabel: string;
  yearLabel: string;
}) {
  const [mode, setMode] = useState<"edit" | "close" | "delete" | "open">("edit");
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const {
    register,
    setValue,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AssessmentInput>({
    resolver: zodResolver(assessmentContract),
    defaultValues: defaults,
  });
  const titles = {
    edit: "Edit assessment",
    close: "Close submissions",
    delete: "Delete assessment",
    open: "Open assessment",
  };

  function save(change: AssessmentInput | "delete" | "close" | "open") {
    startTransition(async () => {
      const result = await changeAssessment(id, change);
      if (result.error) showFormErrors(result.error, setError);
      else setOpen(false);
    });
  }

  return (
    <>
      <Menu.Root>
        <Menu.Trigger ref={trigger} render={<Button />}>
          Manage assessment <ChevronDown />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner sideOffset={4} align="end" className="z-40">
            <Menu.Popup
              className="min-w-48 rounded-md border bg-popover p-1 text-sm shadow-lg"
              finalFocus={() => !open}
            >
              {(["edit", closed ? "open" : "close", "delete"] as const)
                .filter(Boolean)
                .map((value) => (
                  <Menu.Item
                    key={value}
                    disabled={(value === "delete" && locked) || (value === "close" && closed)}
                    className="cursor-pointer rounded px-3 py-2 outline-none data-highlighted:bg-muted data-disabled:opacity-50"
                    onClick={() => {
                      reset(defaults);
                      setMode(value);
                      setOpen(true);
                    }}
                  >
                    {titles[value]}
                  </Menu.Item>
                ))}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!pending) setOpen(value);
        }}
        returnFocus={trigger}
        title={titles[mode]}
        description={defaults.title}
      >
        <div className="grid gap-4 p-4">
          {mode === "edit" ? (
            <form className="grid gap-3" onSubmit={handleSubmit(save)}>
              <label>
                Title
                <Input {...register("title")} required maxLength={150} />
              </label>
              <fieldset disabled={locked} className="grid gap-2">
                <label>
                  Module
                  <SearchableSelect
                    id="moduleId"
                    label="Module"
                    endpoint="/api/modules"
                    initial={{ value: defaults.moduleId, label: moduleLabel }}
                    disabled={locked}
                    invalid={!!errors.moduleId}
                    onChange={(item) => {
                      setValue("moduleId", item?.value ?? "", { shouldValidate: true });
                    }}
                  />
                </label>
                <label>
                  Academic year
                  <SearchableSelect
                    id="academicYearId"
                    label="Academic year"
                    endpoint="/api/academic-years"
                    initial={{ value: defaults.academicYearId, label: yearLabel }}
                    disabled={locked}
                    invalid={!!errors.academicYearId}
                    onChange={(item) => {
                      setValue("academicYearId", item?.value ?? "", { shouldValidate: true });
                    }}
                  />
                </label>
              </fieldset>
              <label>
                Deadline date &#40;Registry time, Asia/Dhaka&#41;
                <Input type="date" required {...register("deadlineDate")} />
              </label>
              <label>
                Deadline time
                <Input type="time" required {...register("deadlineTime")} />
              </label>

              {locked && <p>Existing academic work locks the module, year and deadline.</p>}
              <Button type="submit" disabled={pending}>
                Save changes
              </Button>
            </form>
          ) : (
            <>
              <Alert
                role="note"
                variant={mode === "close" ? "warning" : mode === "open" ? "default" : "destructive"}
              >
                <AlertDescription>
                  {mode === "close"
                    ? "Students will no longer be able to upload or replace files. Existing work is retained."
                    : mode === "open"
                      ? "Open this assessment for student submissions."
                      : "Permanently delete this assessment? It has no submissions or grades."}
                </AlertDescription>
              </Alert>
              <div className="flex justify-end gap-2">
                <Button variant="outline" disabled={pending} onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  disabled={pending}
                  variant={mode === "close" || mode === "open" ? "default" : "destructive"}
                  onClick={() => save(mode)}
                >
                  {titles[mode]}
                </Button>
              </div>
            </>
          )}
          {Object.entries(errors).map(([key, error]) => (
            <p role="alert" className="text-destructive" key={key}>
              {error.message}
            </p>
          ))}
          {mode === "edit" && (
            <Button disabled={pending} variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          )}
        </div>
      </Dialog>
    </>
  );
}
