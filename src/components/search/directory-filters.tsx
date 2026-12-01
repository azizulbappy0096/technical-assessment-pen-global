"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { queryHref } from "@/lib/query-params";

import { Button } from "@/components/ui/button";
import { SearchInput } from "./search-input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Select } from "@/components/ui/select";

type FilterSelect = { name: string; label: string } & (
  { options: { value: string; label: string }[] } | { endpoint: string; selectedLabel?: string }
);

function restoreFilters(form: HTMLFormElement, params: URLSearchParams) {
  for (const control of form.elements) {
    if (control instanceof HTMLInputElement || control instanceof HTMLSelectElement) {
      if (!control.name) continue;
      control.value = params.get(control.name) ?? "";
    }
  }
}

export function DirectoryFilters({
  path,
  filters,
  selects = [],
  searchLabel = "Search name or student ID",
}: {
  path: string;
  filters: Record<string, string>;
  selects?: FilterSelect[];
  searchLabel?: string;
}) {
  const [resetKey, setResetKey] = useState(0);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const pending = useRef(new Set<string>());
  const latestRequest = useRef<string | null>(null);
  const applied = queryHref(path, filters, {});

  useEffect(() => {
    if (pending.current.delete(applied)) {
      if (latestRequest.current === applied) {
        pending.current.clear();
        latestRequest.current = null;
      }
    } else if (formRef.current) {
      restoreFilters(formRef.current, new URL(applied, window.location.origin).searchParams);
    }
  }, [applied]);

  useEffect(() => {
    function restoreHistory() {
      pending.current.clear();
      latestRequest.current = null;
      if (formRef.current)
        restoreFilters(formRef.current, new URLSearchParams(window.location.search));
    }
    window.addEventListener("popstate", restoreHistory);
    return () => window.removeEventListener("popstate", restoreHistory);
  }, []);

  function apply(form: HTMLFormElement) {
    const values = Object.fromEntries(
      Array.from(new FormData(form), ([name, value]) => [name, String(value).trim()]),
    );
    const href = queryHref(path, values, {});
    if (href === latestRequest.current) return;
    if (href === window.location.pathname + window.location.search && !pending.current.size) return;
    latestRequest.current = href;
    pending.current.add(href);
    router.replace(href, { scroll: false });
  }

  return (
    <form
      ref={formRef}
      role="search"
      action={path}
      onSubmit={(event) => {
        event.preventDefault();
        apply(event.currentTarget);
      }}
      className="flex flex-wrap items-center gap-2.5 p-4"
    >
      <SearchInput
        name="search"
        defaultValue={filters.search}
        maxLength={100}
        aria-label={searchLabel}
        placeholder={searchLabel}
        className="min-h-11 w-full sm:max-w-80"
      />
      {selects.map((select) => {
        const { name, label } = select;
        if ("endpoint" in select) {
          const value = filters[name];
          return (
            <div key={name + value + resetKey}>
              <input type="hidden" name={name} defaultValue={value} />
              <SearchableSelect
                label={label}
                endpoint={select.endpoint}
                initial={value ? { value, label: select.selectedLabel ?? value } : null}
                onChange={(item) => {
                  const form = formRef.current;
                  const input = form?.elements.namedItem(name);
                  if (form && input instanceof HTMLInputElement) {
                    input.value = item?.value ?? "";
                    apply(form);
                  }
                }}
              />
            </div>
          );
        }
        return (
          <Select
            key={name}
            name={name}
            defaultValue={filters[name]}
            aria-label={label}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          >
            <option value="">{label}</option>
            {select.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        );
      })}
      <Button
        type="button"
        variant="ghost"
        onClick={() => {
          const form = formRef.current;
          if (form) {
            setResetKey((key) => key + 1);
            restoreFilters(form, new URLSearchParams());
            apply(form);
          }
        }}
      >
        {selects.length ? "Clear filters" : "Clear search"}
      </Button>
    </form>
  );
}
