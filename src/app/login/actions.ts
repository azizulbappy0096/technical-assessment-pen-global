"use server";

import { parseSetCookieHeader, toCookieOptions } from "better-auth/cookies";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { failure, type ActionResult } from "@/lib/action-result";
import { auth } from "@/lib/auth";
import { formatValidationError } from "@/lib/errors";

import { loginContract, type LoginInput } from "../../features/auth/contracts";

// Use Better Auth's HTTP handler so sign-in also runs its rate limiter.
async function authRequest(path: string, body: object) {
  const requestHeaders = new Headers(await headers());
  requestHeaders.set("content-type", "application/json");
  requestHeaders.delete("content-length");
  const response = await auth.handler(
    new Request(new URL("/api/auth/" + path, process.env.BETTER_AUTH_URL), {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify(body),
    }),
  );

  const jar = await cookies();
  for (const header of response.headers.getSetCookie()) {
    for (const [key, value] of parseSetCookieHeader(header)) {
      jar.set(key, value.value, toCookieOptions(value));
    }
  }
  return response;
}

export async function signIn(values: LoginInput): Promise<ActionResult<never>> {
  const parsed = loginContract.safeParse(values);
  if (!parsed.success) return { data: null, error: formatValidationError(parsed.error) };

  const response = await authRequest("sign-in/email", parsed.data);
  if (response.status === 429) return failure("Too many attempts. Please wait a minute.");

  if ([400, 401, 403].includes(response.status)) return failure("Check your email and password.");
  if (!response.ok) throw new Error("Sign-in failed.");
  redirect("/");
}

export async function signOut() {
  const response = await authRequest("sign-out", {});
  if (!response.ok) throw new Error("Sign-out failed.");
  redirect("/login");
}
