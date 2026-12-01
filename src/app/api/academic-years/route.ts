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

  const where = { label: search };
  const [rows, total] = await Promise.all([
    db.academicYear.findMany({
      where,
      skip: offset,
      take: limit,
      select: { id: true, label: true },
      orderBy: [{ startsOn: "desc" }, { id: "asc" }],
    }),
    db.academicYear.count({ where }),
  ]);

  const items = rows.map((row) => ({
    value: params.get("use") === "filter" ? row.label : row.id,
    label: row.label,
  }));
  return Response.json({ items, paging: { limit, offset, total } });
}
