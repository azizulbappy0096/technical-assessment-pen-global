"use client";

import { Combobox } from "@base-ui/react/combobox";

import { Input } from "./input";

export type Choice = { value: string; label: string };
export function SearchableSelect({
  id,
  name,
  label,
  choices,
  value,
  onChange,
}: {
  id?: string;
  name?: string;
  label: string;
  choices: Choice[];
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <Combobox.Root<Choice>
      isItemEqualToValue={(a, b) => a.value === b.value}
      items={choices}
      name={name}
      defaultValue={choices.find((c) => c.value === value) ?? null}
      autoHighlight
      itemToStringLabel={(item) => item.label}
      itemToStringValue={(item) => item.value}
      onValueChange={(item) => onChange?.(item?.value ?? "")}
    >
      <div className="flex min-w-0 items-center gap-1">
        <Combobox.Input id={id} aria-label={label} placeholder={label} render={<Input />} />
        <Combobox.Clear aria-label={"Clear " + label} className="px-2 text-sm underline">
          Clear
        </Combobox.Clear>
      </div>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="z-60 w-(--anchor-width)">
          <Combobox.Popup className="max-h-64 overflow-auto rounded-md border bg-popover p-1 text-sm shadow-md">
            <Combobox.Empty className="px-3 py-2 empty:hidden">
              No matches. Try a different name or code.
            </Combobox.Empty>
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
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
