import { redirect } from "next/navigation";

import { currentUser } from "@/features/auth/access";
import { LoginForm } from "@/features/auth/components/login-form";

export default async function LoginPage() {
  const user = await currentUser();

  if (user) redirect(user.role === "STAFF" ? "/staff" : "/student");

  return (
    <>
      {" "}
      <h1
        id="sign-in-heading"
        className="font-heading text-4xl leading-tight tracking-tight sm:text-[2.75rem]"
      >
        Sign in
      </h1>
      <p className="mt-3 mb-7 text-sm leading-relaxed text-muted-foreground">
        Use the account provided by your Registry team.
      </p>
      <LoginForm />
    </>
  );
}
