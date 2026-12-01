"use client";

import { Combobox } from "@base-ui/react/combobox";
import { useEffect, useState } from "react";
import { Input } from "./input";
import { XIcon } from "lucide-react";

export type Choice = { value: string; label: string; defaultFee?: string };
type Page = { items: Choice[]; paging: { offset: number; limit: number; total: number } };

export function SearchableSelect({
  id,
  label,
  endpoint,
  initial,
  onChange,
  disabled,
  invalid,
  describedBy,
}: {
  id?: string;
  label: string;
  endpoint: string;
  initial?: Choice | null;
  onChange: (item: Choice | null) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [items, setItems] = useState<Choice[]>([]);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  function restart(search: string) {
    setQuery(search);
    setOffset(0);
    setNextOffset(null);
    setItems([]);
    setStatus("loading");
  }

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = window.setTimeout(
      async () => {
        const url = new URL(endpoint, window.location.origin);
        url.searchParams.set("q", query);
        url.searchParams.set("offset", String(offset));

        try {
          const result = await fetch(url, { signal: controller.signal });
          if (!result.ok) throw new Error();
          const page: Page = await result.json();
          if (controller.signal.aborted) return;
          setItems((previous) => (offset ? [...previous, ...page.items] : page.items));
          const next = page.paging.offset + page.items.length;
          setNextOffset(page.items.length && next < page.paging.total ? next : null);
          setStatus("ready");
        } catch {
          if (!controller.signal.aborted) setStatus("error");
        }
      },
      query && !offset ? 200 : 0,
    );

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [endpoint, query, offset, open, attempt]);

  function loadMore() {
    if (nextOffset === null || status !== "ready") return;
    setStatus("loading");
    setOffset(nextOffset);
  }

  return (
    <Combobox.Root<Choice>
      isItemEqualToValue={(a, b) => a.value === b.value}
      items={items}
      filter={null}
      openOnInputClick
      disabled={disabled}
      defaultValue={initial ?? null}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) restart("");
      }}
      onInputValueChange={(value, event) => {
        if (event.reason === "input-change" && value !== query) restart(value);
      }}
      autoHighlight
      itemToStringLabel={(item) => item.label}
      itemToStringValue={(item) => item.value}
      onValueChange={(item, event) => {
        if (event.reason === "input-clear") {
          event.cancel();
          return;
        }
        if (event.reason === "clear-press" && query) restart("");
        onChange(item);
      }}
    >
      <div className="relative min-w-0">
        <Combobox.Input
          id={id}
          maxLength={100}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          onKeyDown={(event) => {
            if (open && event.key === "PageDown" && nextOffset !== null) {
              event.preventDefault();
              loadMore();
            }
          }}
          aria-label={label}
          placeholder={label}
          render={<Input />}
        />
        <Combobox.Clear
          aria-label={"Clear " + label}
          className="absolute z-10 right-0 top-1/2 -translate-y-1/2 px-2 cursor-pointer"
        >
          <XIcon className="h-4 w-4" />
        </Combobox.Clear>
      </div>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="z-60 w-(--anchor-width)">
          <Combobox.Popup className="max-h-64 overflow-auto rounded-md border bg-popover p-1 text-sm shadow-md">
            {status === "ready" && (
              <Combobox.Empty className="px-3 py-2 empty:hidden">
                No matches. Try a different name or code.
              </Combobox.Empty>
            )}
            <Combobox.List>
              {(choice: Choice) => (
                <Combobox.Item
                  key={choice.value}
                  value={choice}
                  className="cursor-pointer rounded px-3 py-2 data-highlighted:bg-accent"
                >
                  {choice.label}
                </Combobox.Item>
              )}
            </Combobox.List>
            <div aria-live="polite">
              {status === "loading" && "Loading…"}
              {status === "error" && (
                <>
                  Couldn’t load options.{" "}
                  <button
                    type="button"
                    className="underline"
                    onClick={() => {
                      setStatus("loading");
                      setAttempt((value) => value + 1);
                    }}
                  >
                    Retry
                  </button>
                </>
              )}
            </div>
            {nextOffset !== null && (
              <button
                type="button"
                className="px-3 py-2 underline"
                aria-disabled={status !== "ready"}
                onClick={loadMore}
              >
                Load more
              </button>
            )}
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
