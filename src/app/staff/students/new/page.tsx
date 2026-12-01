import Link from "next/link";
import { EnrolmentForm } from "@/features/staff/students/components/enrolment-form";
import { db } from "@/lib/db";

export default async function NewStudentPage() {
  const year = await db.academicYear.findFirst({
    orderBy: [{ startsOn: "desc" }, { id: "asc" }],
    select: { id: true, label: true },
  });

  return (
    <div className="space-y-6">
      <header>
        <nav aria-label="Breadcrumb" className="mb-2 text-sm text-muted-foreground">
          <Link href="/staff/students" className="hover:underline">
            Students
          </Link>{" "}
          / Enrol a student
        </nav>
        <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">Enrol a student</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create a student record and assign the programme fee.
        </p>
        <div aria-hidden="true" className="mt-5 h-0.5 w-11 bg-ring" />
      </header>
      <EnrolmentForm year={year} />
    </div>
  );
}
