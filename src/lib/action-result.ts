import type { Result } from "./utils";

export type ActionError = { message: string; fieldErrors: Record<string, string> };
export type ActionResult<T> = Result<T, ActionError>;

export function failure(message: string, field?: string): { error: ActionError; data: null } {
  return { data: null, error: { message, fieldErrors: field ? { [field]: message } : {} } };
}
