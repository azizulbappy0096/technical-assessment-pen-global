import { currentUser } from "@/features/auth/access";
import { db } from "@/lib/db";
import { isUuid } from "@/lib/identifiers";
import { readSubmission } from "@/lib/storage";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });

  const { id } = await params;
  if (!isUuid(id)) return new Response(null, { status: 404 });

  const file = await db.submission.findFirst({
    where: { id, ...(user.role === "STAFF" ? {} : { student: { userId: user.id } }) },
    select: { storageKey: true, originalFilename: true, fileType: true },
  });
  if (!file) return new Response(null, { status: 404 });

  try {
    const bytes = await readSubmission(file.storageKey);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type":
          file.fileType === "PDF"
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition":
          "attachment; filename*=UTF-8''" +
          encodeURIComponent(file.originalFilename).replace(/'/g, "%27"),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT")
      return new Response("File unavailable.", { status: 404 });

    throw error;
  }
}
