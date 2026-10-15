// Keep export requests within the API cap; never print a silently truncated list.
export async function collectResultPages<T extends { _id: string }>(
  fetchPage: (params: Record<string, unknown>) => Promise<any>,
  filters: Record<string, unknown>,
): Promise<T[]> {
  const rows: T[] = [];
  const seen = new Set<string>();
  let total: number | undefined;
  for (let page = 1; ; page++) {
    const response = await fetchPage({ ...filters, page, limit: 100 });
    if (!response || !Array.isArray(response.data) || response.page !== page || response.limit !== 100 ||
      !Number.isSafeInteger(response.total) || response.total < 0 ||
      response.totalPages !== Math.ceil(response.total / 100) ||
      response.data.length !== Math.max(0, Math.min(100, response.total - (page - 1) * 100))) {
      throw new Error('Incomplete result export. Please refresh and try again.');
    }
    if (total !== undefined && total !== response.total) throw new Error('Results changed during export. Please try again.');
    total = response.total;
    for (const row of response.data as T[]) {
      if (!row || typeof row._id !== 'string' || seen.has(row._id)) throw new Error('Results changed during export. Please try again.');
      seen.add(row._id); rows.push(row);
    }
    if (page >= response.totalPages) return rows;
  }
}
