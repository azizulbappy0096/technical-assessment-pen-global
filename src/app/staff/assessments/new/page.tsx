import Link from "next/link";

import { db } from "@/lib/db";
import { AssessmentForm } from "@/features/staff/assessments/components/assessment-form";

export default async function NewAssessmentPage() {
  const year = await db.academicYear.findFirst({
    orderBy: [{ startsOn: "desc" }, { id: "asc" }],
    select: { id: true, label: true },
  });

  return (
    <div className="space-y-6">
      <header>
        <nav aria-label="Breadcrumb" className="mb-2 text-sm text-muted-foreground">
          <Link href="/staff/assessments" className="hover:underline">
            Assessments
          </Link>{" "}
          / Create assessment
        </nav>
        <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">Create assessment</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Assign work to a module and academic year.
        </p>
        <div aria-hidden="true" className="mt-5 h-0.5 w-11 bg-ring" />
      </header>
      <AssessmentForm year={year} />
    </div>
  );
}
