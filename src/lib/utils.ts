export { cn } from "cn";

export type Result<T, E> = { error: null; data: T } | { error: E; data: null };
