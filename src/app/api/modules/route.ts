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

  const where = {
    programme: { isActive: true },
    OR: [{ code: search }, { title: search }, { programme: { name: search } }],
  };

  const [rows, total] = await Promise.all([
    db.module.findMany({
      where,
      skip: offset,
      take: limit,
      select: { id: true, title: true, code: true, programme: { select: { name: true } } },
      orderBy: [{ programme: { name: "asc" } }, { code: "asc" }, { id: "asc" }],
    }),
    db.module.count({ where }),
  ]);

  const items = rows.map((row) => ({
    value: row.id,
    label: `${row.code} · ${row.title} (${row.programme.name})`,
  }));
  return Response.json({ items, paging: { limit, offset, total } });
}
