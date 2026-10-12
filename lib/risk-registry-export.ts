export function riskRegistryCsv(rows: any[], date: string): string {
  const cell = (value: unknown) => {
    let text = String(value ?? '');
    // Prevent untrusted values from becoming spreadsheet formulas.
    if (/^[\s]*[=+\-@]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  };
  const header = ['Date', 'Student', 'Student Phone', 'Student ID', 'OMR Roll', 'Batch', 'Exam', 'Guardian', 'Guardian Phone', 'Inquiry Status', 'Note', 'Next Follow-up'];
  const records = rows.map((s) => [
    date, s.fullName, s.phoneNumber, s.studentId, s.omrRoll, s.batch?.name, s.exam?.title,
    s.guardianName, s.guardianPhone, s.inquiry?.status || 'NOT_CONTACTED',
    s.inquiry?.note, s.inquiry?.nextFollowUpAt,
  ]);
  return '\uFEFF' + [header, ...records].map((row) => row.map(cell).join(',')).join('\r\n');
}

export async function collectRiskRegistry(
  fetchPage: (params: any) => Promise<any>,
  filters: Record<string, unknown>,
): Promise<any[]> {
  const rows: any[] = [];
  let expectedTotal: number | undefined;
  for (let page = 1; ; page++) {
    const result = await fetchPage({ ...filters, page, limit: 100 });
    if (!Array.isArray(result?.data) || !Number.isInteger(result?.total) || result.total < 0) {
      throw new Error('Invalid registry response. Please refresh and try again.');
    }
    if (expectedTotal === undefined) expectedTotal = Number(result.total);
    if (result.total !== expectedTotal) throw new Error('Registry changed during download. Please try again.');
    rows.push(...result.data);
    if (rows.length === expectedTotal) break;
    if (!result.data.length || rows.length > expectedTotal) throw new Error('Incomplete registry download. Please try again.');
  }
  const keys = rows.map((s) => s._id + ':' + s.exam?._id + ':' + s.batch?._id);
  if (new Set(keys).size !== rows.length) throw new Error('Registry changed during download. Please try again.');
  return rows;
}
