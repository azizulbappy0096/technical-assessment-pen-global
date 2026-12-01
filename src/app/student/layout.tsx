import type { ReactNode } from "react";

import { requireRole } from "@/features/auth/access";
import { DashboardLayout } from "@/layouts/dashboard/layout";

const links = [
  { label: "My assessments", href: "/student/assessments" },
  { label: "My marksheet", href: "/student/marksheet" },
];

export default async function StudentLayout({ children }: { children: ReactNode }) {
  const user = await requireRole("STUDENT");

  return (
    <DashboardLayout
      title="Student portal"
      account={{ name: user.name, label: "Student account" }}
      overviewHref="/student"
      links={links}
    >
      {children}
    </DashboardLayout>
  );
}
