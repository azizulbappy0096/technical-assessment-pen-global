import "server-only";

import { failure, type ActionResult } from "@/lib/action-result";
import { db } from "@/lib/db";
import { fileType, storeFile, removeFile } from "@/lib/storage";

export async function submitFile(
  userId: string,
  assessmentId: string,
  file: File,
): Promise<ActionResult<{ id: string }>> {
  if (!file.size || file.size > 10 * 1024 * 1024)
    return failure("Choose a non-empty file up to 10 MiB.", "file");

  const name = Array.from(file.name, (character) => {
    const code = character.codePointAt(0)!;
    return code < 32 || code === 127 || character === "/" || code === 92 ? "_" : character;
  })
    .join("")
    .trim();
  if (!name || name.length > 200) return failure("Choose a file with a shorter filename.", "file");

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = fileType(name, bytes);
  if (!type) return failure("Choose a valid PDF or DOCX document.", "file");

  const key = await storeFile(bytes, type);
  let previousKey: string | undefined;
  let result: ActionResult<{ id: string }>;

  try {
    result = await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Assessment" WHERE id = ${assessmentId}::uuid FOR SHARE`;
      await tx.$queryRaw`SELECT id FROM "Student" WHERE "userId" = ${userId}::uuid FOR UPDATE`;
      const student = await tx.student.findUnique({
        where: { userId },
        select: { id: true, status: true, academicYearId: true, programmeId: true },
      });
      if (student?.status !== "ENROLLED") return failure("An active enrolment is required.");

      const assessment = await tx.assessment.findFirst({
        where: {
          id: assessmentId,
          academicYearId: student.academicYearId,
          module: { programmeId: student.programmeId },
        },
        select: { deadline: true, closedAt: true },
      });

      if (!assessment || assessment.closedAt)
        return failure("This assessment is unavailable for submission.");
      const pair = { studentId: student.id, assessmentId };
      const existing = await tx.submission.findUnique({
        where: { studentId_assessmentId: pair },
        select: { storageKey: true },
      });

      const now = new Date();
      if (existing && now >= assessment.deadline)
        return failure("The deadline has passed. Your existing submission is retained.");

      const data = {
        storageKey: key,
        originalFilename: name,
        fileType: type,
        fileSize: file.size,
        lastSubmittedAt: now,
      };

      const submission = await tx.submission.upsert({
        where: { studentId_assessmentId: pair },
        create: { ...pair, ...data, firstSubmittedAt: now },
        update: data,
        select: { id: true },
      });
      previousKey = existing?.storageKey;
      return { data: submission, error: null };
    });
  } catch (error) {
    const recorded = await db.submission.findUnique({
      where: { storageKey: key },
      select: { id: true },
    });
    if (!recorded) await removeFile(key);
    throw error;
  }

  if (result.error) await removeFile(key);
  else if (previousKey) await removeFile(previousKey);
  return result;
}
