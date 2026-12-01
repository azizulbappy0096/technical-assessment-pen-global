import { auth } from "@/lib/auth";

export const runtime = "nodejs";

async function handle(request: Request) {
  const path = new URL(request.url).pathname;
  const allowed =
    request.method === "GET"
      ? ["/api/auth/get-session"]
      : ["/api/auth/sign-in/email", "/api/auth/sign-out"];
  if (!allowed.includes(path)) return new Response(null, { status: 404 });
  return auth.handler(request);
}

export { handle as GET, handle as POST };
