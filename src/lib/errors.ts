import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ZodError } from "zod";
import type { ActionError } from "./action-result";

export function showFormErrors<T extends FieldValues>(
  error: ActionError,
  setError: UseFormSetError<T>,
) {
  for (const [name, message] of Object.entries(error.fieldErrors)) {
    setError(name as Path<T>, { type: "server", message });
  }
  setError("root", { type: "server", message: error.message });
}

export function formatValidationError(error: ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !Object.hasOwn(fieldErrors, field)) {
      fieldErrors[field] = issue.message;
    }
  }

  return { message: "Check the highlighted fields.", fieldErrors };
}
