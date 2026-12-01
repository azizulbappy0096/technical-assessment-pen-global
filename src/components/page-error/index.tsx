"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function PageError({
  title,
  description,
  retry,
}: {
  title: string;
  description: string;
  retry: () => void;
}) {
  return (
    <Alert variant="destructive" className="gap-3 border-destructive/30 p-5">
      <h1 className="font-semibold">{title}</h1>
      <AlertDescription>{description}</AlertDescription>
      <Button type="button" onClick={retry} className="mt-2 w-fit">
        Try again
      </Button>
    </Alert>
  );
}
