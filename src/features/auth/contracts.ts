import { z } from "zod";

export const loginContract = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(1, "Enter your password.").max(128),
});

export type LoginInput = z.infer<typeof loginContract>;
