import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { LocalDateTime, LocalTimeZone } from "@/components/ui/local-date-time";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeading } from "@/components/ui/registry";
import { StatusBadge } from "@/components/ui/status-badge";
import { UploadForm } from "@/features/student/assessments/components/upload-form";
import {
  getStudentAssessment,
  submissionStatus,
} from "@/features/student/assessments/student-assessments";
import { isUuid } from "@/lib/identifiers";

export default async function AssessmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const item = await getStudentAssessment(id);
  if (!item) notFound();

  const submission = item.submissions[0];
  const past = item.deadline <= new Date();

  return (
    <div className="space-y-5">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link className="hover:underline" href="/student/assessments">
          My assessments
        </Link>{" "}
        / Assessment
      </nav>
      <PageHeading title={item.title} detail={item.module.code + " · " + item.module.title} />
      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <Card className="order-2 lg:order-1">
          <CardHeader className="border-b">
            <CardTitle>Submit your work</CardTitle>
            {!item.closedAt && !(past && submission) && (
              <CardDescription>Choose one file to send to the Registry.</CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {submission && (
              <p>
                <a className="underline" href={"/api/submissions/" + submission.id + "/download"}>
                  {submission.originalFilename}
                </a>{" "}
                · {(submission.fileSize / 1024).toFixed(1)} KiB ·{" "}
                <LocalDateTime value={submission.lastSubmittedAt.toISOString()} />
              </p>
            )}
            {item.closedAt ? (
              <Alert role="status">
                <AlertTitle>Submissions are closed</AlertTitle>
                <AlertDescription>
                  The Registry has closed uploads for this assessment.
                </AlertDescription>
              </Alert>
            ) : past && submission ? (
              <Alert role="status">
                <AlertTitle>Replacement closed</AlertTitle>
                <AlertDescription>
                  The deadline has passed. Your submitted file is retained.
                </AlertDescription>
              </Alert>
            ) : (
              <>
                {past && (
                  <Alert role="status" variant="warning">
                    <AlertTitle>Your submission will be late</AlertTitle>
                    <AlertDescription>
                      The deadline has passed. You can still submit your first file.
                    </AlertDescription>
                  </Alert>
                )}
                <UploadForm id={id} replacing={!!submission} />
              </>
            )}
          </CardContent>
        </Card>
        <Card className="order-1 lg:order-2">
          <CardHeader className="border-b">
            <CardTitle>Submission details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <StatusBadge>
                  {submissionStatus(item.deadline, submission?.firstSubmittedAt, item.closedAt)}
                </StatusBadge>
              </dd>
              <dt className="text-muted-foreground">Deadline</dt>
              <dd>
                <LocalDateTime value={item.deadline.toISOString()} />
              </dd>
              <dt className="text-muted-foreground">Time zone</dt>
              <dd>
                <LocalTimeZone />
              </dd>
            </dl>
            {!item.closedAt && !past && (
              <Alert role="note">
                <AlertTitle>Replacing a file</AlertTitle>
                <AlertDescription>
                  You can replace your submission before the deadline.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
