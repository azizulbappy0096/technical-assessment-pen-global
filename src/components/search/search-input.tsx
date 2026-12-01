"use client";

import { useEffect, useRef, type ComponentProps } from "react";

import { Input } from "@/components/ui/input";

export function SearchInput(props: Omit<ComponentProps<typeof Input>, "type" | "onChange">) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const cancel = () => clearTimeout(timer.current);
    window.addEventListener("popstate", cancel);
    return () => {
      cancel();
      window.removeEventListener("popstate", cancel);
    };
  }, []);

  return (
    <Input
      {...props}
      type="search"
      onChange={({ currentTarget }) => {
        clearTimeout(timer.current);
        const form = currentTarget.form;
        timer.current = setTimeout(() => form?.requestSubmit(), 350);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          clearTimeout(timer.current);
          event.currentTarget.form?.requestSubmit();
        }
      }}
    />
  );
}
