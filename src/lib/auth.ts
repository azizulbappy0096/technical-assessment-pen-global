import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";

import { loginContract } from "@/features/auth/contracts";
import { db } from "@/lib/db";

export const auth = betterAuth({
  logger: { disabled: true },
  database: prismaAdapter(db, { provider: "postgresql", transaction: true }),
  emailAndPassword: { enabled: true, disableSignUp: true },
  advanced: { database: { generateId: "uuid" }, ipAddress: { ipAddressHeaders: [] } },
  session: { expiresIn: 28800, cookieCache: { enabled: false } },
  user: {
    additionalFields: {
      role: { type: ["STAFF", "STUDENT"], defaultValue: "STUDENT", input: false },
      isActive: { type: "boolean", defaultValue: true, input: false },
    },
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    customRules: { "/sign-in/email": { window: 60, max: 10 } },
  },
  disabledPaths: [
    "/sign-up/email",
    "/change-password",
    "/set-password",
    "/request-password-reset",
    "/reset-password",
    "/update-user",
    "/change-email",
    "/delete-user",
  ],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-in/email") {
        const result = loginContract.safeParse(ctx.body);
        if (!result.success)
          throw new APIError("BAD_REQUEST", { message: "Enter a valid email and password." });
        return { context: { body: result.data } };
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const user = await db.user.findUnique({
            where: { id: session.userId },
            select: { isActive: true },
          });
          if (!user?.isActive)
            throw new APIError("UNAUTHORIZED", { message: "Invalid email or password." });
        },
      },
    },
  },
});
