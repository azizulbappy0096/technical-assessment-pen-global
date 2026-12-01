import { currentUser } from "@/features/auth/access";
import { readLookupParams } from "@/lib/query-params";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const user = await currentUser();
  if (user?.role !== "STAFF") return new Response(null, { status: user ? 403 : 401 });

  const params = new URL(request.url).searchParams;
  const query = readLookupParams(params);
  if (!query) return Response.json({ error: "Invalid lookup parameters." }, { status: 400 });

  const { q, limit, offset } = query;
  const search = { contains: q, mode: "insensitive" as const };
  const programmeUse = params.get("use") ?? "filter";

  if (!["filter", "placement", "enrolment"].includes(programmeUse))
    return Response.json({ error: "Invalid programme use." }, { status: 400 });

  const where = {
    ...(programmeUse !== "filter" && { isActive: true }),
    OR: [{ name: search }, { code: search }],
  };

  const [rows, total] = await Promise.all([
    db.programme.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: [{ name: "asc" }, { code: "asc" }],
      select: { id: true, code: true, name: true, defaultFee: programmeUse === "enrolment" },
    }),
    db.programme.count({ where }),
  ]);

  const items = rows.map((row) => ({
    value: programmeUse === "filter" ? row.code : row.id,
    label: programmeUse === "enrolment" ? `${row.name} · ${row.code}` : row.name,
    ...(programmeUse === "enrolment" && { defaultFee: row.defaultFee.toString() }),
  }));

  return Response.json({ items, paging: { limit, offset, total } });
}
