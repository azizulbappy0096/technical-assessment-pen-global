"use client";

import {
  ChartNoAxesColumn,
  CreditCard,
  FileSpreadsheet,
  FileText,
  LayoutGrid,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const icons = {
  Overview: LayoutGrid,
  Students: Users,
  Fees: CreditCard,
  Assessments: FileText,
  Results: ChartNoAxesColumn,
  "My assessments": FileText,
  "My marksheet": FileSpreadsheet,
};

export function DashboardNavigation({
  title,
  overviewHref,
  links,
}: {
  title: string;
  overviewHref: "/staff" | "/student";
  links: readonly { label: string; href: string }[];
}) {
  const pathname = usePathname();
  const items = [{ label: "Overview", href: overviewHref }, ...links];

  return (
    <nav aria-label={`${title} navigation`}>
      <ul className="space-y-1">
        {items.map(({ label, href }) => {
          const Icon = icons[label as keyof typeof icons] ?? FileText;
          const active =
            pathname === href || (href !== overviewHref && pathname.startsWith(`${href}/`));
          const className = `flex min-h-11 items-center gap-3 rounded-md border-s-2 px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring ${active ? "border-sidebar-primary bg-sidebar-accent font-semibold text-sidebar-accent-foreground" : "border-transparent text-muted-foreground"}`;
          return (
            <li key={label}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`${className} hover:bg-sidebar-accent/60`}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
