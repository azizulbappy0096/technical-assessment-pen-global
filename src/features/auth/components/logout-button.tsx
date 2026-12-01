"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { signOut } from "../../../app/login/actions";

export function LogoutButton() {
  const [, formAction, isPending] = useActionState(signOut, null);

  return (
    <form action={formAction}>
      <Button type="submit" variant="ghost" disabled={isPending}>
        {isPending ? "Signing out…" : "Sign out"}
      </Button>
    </form>
  );
}
