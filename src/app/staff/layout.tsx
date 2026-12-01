import type { ReactNode } from "react";

import { requireRole } from "@/features/auth/access";
import { DashboardLayout } from "@/layouts/dashboard/layout";

const links = [
  { label: "Students", href: "/staff/students" },
  { label: "Fees", href: "/staff/fees" },
  { label: "Assessments", href: "/staff/assessments" },
  { label: "Results", href: "/staff/results" },
];

export default async function StaffLayout({ children }: { children: ReactNode }) {
  const user = await requireRole("STAFF");

  return (
    <DashboardLayout
      title="Staff Registry"
      account={{ name: user.name, label: "Staff account" }}
      overviewHref="/staff"
      links={links}
    >
      {children}
    </DashboardLayout>
  );
}
