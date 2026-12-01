"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { showFormErrors } from "@/lib/errors";

import { signIn } from "@/app/login/actions";
import { loginContract, type LoginInput } from "../contracts";

export function LoginForm() {
  const [pending, startTransition] = useTransition();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginContract),
    defaultValues: { email: "", password: "" },
  });

  async function submit(values: LoginInput) {
    const result = await signIn(values);
    if (result.error) {
      showFormErrors(result.error, setError);
    }
  }

  return (
    <form
      onSubmit={handleSubmit((values) => startTransition(() => submit(values)))}
      noValidate
      className="space-y-4"
    >
      <FieldGroup className="gap-4">
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-1.5">
              <FieldLabel htmlFor="email">Email address</FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                autoComplete="username"
                className="h-11"
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "email-error" : undefined}
              />
              {fieldState.invalid && <FieldError id="email-error" errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="password"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-1.5">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                {...field}
                id="password"
                type="password"
                autoComplete="current-password"
                className="h-11"
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? "password-error" : undefined}
              />
              {fieldState.invalid && <FieldError id="password-error" errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
      {errors.root && (
        <Alert variant="destructive">
          <AlertDescription>{errors.root.message}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" disabled={pending} className="h-11 w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
