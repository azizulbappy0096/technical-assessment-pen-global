"use client";

import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

type MobileMenuProps = { children: ReactNode };

export function MobileMenu({ children }: MobileMenuProps) {
  const pathname = usePathname();
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  }, [pathname]);

  return (
    <details ref={detailsRef} className="shrink-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-md border border-input bg-card px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        <Menu aria-hidden="true" className="size-4" />
        Menu
      </summary>
      <div className="absolute inset-x-0 top-full z-10 max-h-[calc(100svh-4rem)] space-y-4 overflow-y-auto rounded-b-lg border bg-sidebar p-3 shadow-md">
        {children}
      </div>
    </details>
  );
}
