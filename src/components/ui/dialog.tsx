"use client";

import { Dialog as Primitive } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactElement, ReactNode, RefObject } from "react";

export function Dialog({
  title,
  description,
  trigger,
  returnFocus,
  open,
  onOpenChange,
  children,
}: {
  title: string;
  description?: string;
  trigger?: ReactElement;
  returnFocus?: RefObject<HTMLElement | null>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Primitive.Trigger render={trigger} />}
      <Primitive.Portal>
        <Primitive.Backdrop className="fixed inset-0 z-50 bg-black/45" />
        <Primitive.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Primitive.Popup
            finalFocus={returnFocus}
            className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-lg border bg-card text-card-foreground shadow-xl outline-none"
          >
            <div className="flex items-start justify-between gap-4 border-b p-5">
              <div>
                <Primitive.Title className="text-lg font-semibold">{title}</Primitive.Title>
                {description && (
                  <Primitive.Description className="mt-1 text-sm text-muted-foreground">
                    {description}
                  </Primitive.Description>
                )}
              </div>
              <Primitive.Close
                aria-label="Close dialog"
                className="rounded-md border cursor-pointer p-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="size-4" />
              </Primitive.Close>
            </div>
            {children}
          </Primitive.Popup>
        </Primitive.Viewport>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
