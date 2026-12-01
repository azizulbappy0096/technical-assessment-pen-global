"use client";

import { PageError } from "@/components/page-error";

export default function RegistryError({ retry }: { retry: () => void }) {
  return (
    <PageError
      title="Registry unavailable"
      description="The request could not be completed. Please try again."
      retry={retry}
    />
  );
}
