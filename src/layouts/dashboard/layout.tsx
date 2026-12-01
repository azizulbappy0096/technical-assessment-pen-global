import { registryToday } from "@/lib/formatters";
import { Menu } from "lucide-react";
import type { ReactNode } from "react";

import BrandLogo from "@/components/brand/logo";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { DashboardNavigation } from "@/layouts/dashboard/navigation";
import { db } from "@/lib/db";

type DashboardLayoutProps = {
  children: ReactNode;
  title: string;
  account: { name: string; label: string };
  overviewHref: "/staff" | "/student";
  links: readonly { label: string; href: string }[];
};

export async function DashboardLayout({
  children,
  title,
  account,
  overviewHref,
  links,
}: DashboardLayoutProps) {
  const date = registryToday();
  const academicYear = await db.academicYear.findFirst({
    where: { startsOn: { lte: date }, endsOn: { gte: date } },
    orderBy: [{ startsOn: "desc" }, { label: "asc" }],
    select: { label: true },
  });
  const initials = account.name
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toLocaleUpperCase();

  const navigation = (
    <DashboardNavigation title={title} overviewHref={overviewHref} links={links} />
  );

  const accountDetails = (
    <div className="space-y-2 border-t border-sidebar-border pt-4">
      <div className="flex min-w-0 items-center gap-2.5 px-1">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground"
        >
          {initials}
        </span>
        <div className="min-w-0 wrap-anywhere">
          <p className="text-sm font-semibold">{account.name}</p>
          <p className="text-xs text-muted-foreground">{account.label}</p>
        </div>
      </div>
      <LogoutButton />
    </div>
  );

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <a
        href="#dashboard-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-md focus:bg-card focus:p-3"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-svh flex-col gap-10 overflow-y-auto border-e border-sidebar-border bg-sidebar px-4 pt-7 pb-4 text-sidebar-foreground lg:flex">
        <div className="px-2">
          <BrandLogo href="/" subtitle="Student Registry" />
        </div>
        {navigation}
        <div className="mt-auto">{accountDetails}</div>
      </aside>
      <div className="min-w-0">
        <header className="border-b bg-background px-4 text-sidebar-foreground sm:px-7 lg:px-10">
          <div className="relative flex min-h-16 items-center justify-between gap-4 lg:hidden">
            <BrandLogo href="/" subtitle="Student Registry" />
            <details className="shrink-0">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-md border border-input bg-card px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                <Menu aria-hidden="true" className="size-4" />
                Menu
              </summary>
              <div className="absolute inset-x-0 top-full z-10 max-h-[calc(100svh-4rem)] space-y-4 overflow-y-auto rounded-b-lg border bg-sidebar p-3 shadow-md">
                {navigation}
                {accountDetails}
              </div>
            </details>
          </div>
          <div className="hidden min-h-16 items-center justify-between gap-4 text-sm text-muted-foreground lg:flex">
            <p>{title}</p>
            {academicYear && (
              <p className="flex items-center gap-2">
                <span aria-hidden="true" className="size-2 rounded-full bg-ring" />
                Academic year {academicYear.label}
              </p>
            )}
          </div>
        </header>
        <main
          id="dashboard-content"
          tabIndex={-1}
          className="mx-auto min-w-0 max-w-384 px-4 py-6 sm:px-7 sm:py-8 lg:px-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
