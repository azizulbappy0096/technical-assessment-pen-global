export function queryHref(
  path: string,
  current: URLSearchParams | Record<string, string>,
  updates: Record<string, string | number | undefined>,
) {
  const params =
    current instanceof URLSearchParams
      ? new URLSearchParams(current)
      : new URLSearchParams(Object.entries(current).filter(([, value]) => value !== ""));
  for (const [key, value] of Object.entries(updates)) {
    if (value === undefined || value === "") params.delete(key);
    else params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export type PageQuery = Record<string, string | string[] | undefined>;

export function readFilters(query: PageQuery) {
  const value = (key: string) =>
    typeof query[key] === "string" ? query[key].trim().slice(0, 100) : "";
  const page = Number(value("page"));
  return {
    search: value("search"),
    status: value("status"),
    year: value("year"),
    programme: value("programme"),
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function pageOffset(page: number, total: number, limit: number) {
  const last = Math.max(1, Math.ceil(total / limit));
  return (Math.min(Math.max(1, page), last) - 1) * limit;
}

export function readLookupParams(params: URLSearchParams) {
  const q = (params.get("q") ?? "").trim();
  const limit = Number(params.get("limit") ?? "20");
  const offset = Number(params.get("offset") ?? "0");

  if (isNaN(limit) || limit < 1 || limit > 50 || isNaN(offset) || q.length > 100) {
    return null;
  }

  return { q, limit, offset };
}
