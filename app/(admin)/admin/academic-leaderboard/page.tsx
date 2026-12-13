'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Trophy,
  ShieldCheck,
  Download,
  Search,
  Medal,
  RotateCcw,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

import { useBatches } from '@/hooks/api/use-batches';
import { useExams } from '@/hooks/api/use-exams';
import { useDebounce } from '@/hooks/use-debounce';
import { ResultService } from '@/services/result-service';
import { cn } from '@/lib/utils';

type AcademicEntry = {
  studentId: string;
  coachingId?: string;
  fullName: string;
  omrRoll?: string;
  batchNames?: string[];
  totalObtained: number;
  totalMarks: number;
  examsTaken: number;
  percentage: number;
  rank: number;
  accountRestricted?: boolean;
};

const LIMIT_OPTIONS = [25, 50, 100];

function toDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

function toggleValue(list: string[], value: string) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export default function AdminAcademicLeaderboardPage() {
  const [selectedBatchIds, setSelectedBatchIds] = useState<string[]>([]);
  const [selectedExamIds, setSelectedExamIds] = useState<string[]>([]);

  // Leaderboard result limit
  const [limit, setLimit] = useState(25);
  const [studentStatus, setStudentStatus] = useState<'active' | 'restricted' | 'all'>('active');
  const statusLabel = studentStatus === 'active' ? 'Currently eligible students' : studentStatus === 'restricted' ? 'Account-restricted students' : 'All recorded students';
  const [pageSelection, setPageSelection] = useState({ key: '', page: 1 });

  // Exam attendance filters
  // Default: student must have attended at least 3 exams
  const [minExams, setMinExams] = useState(3);
  const [maxExams, setMaxExams] = useState('');

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [search, setSearch] = useState('');
  const [batchQuery, setBatchQuery] = useState('');
  const [examQuery, setExamQuery] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const { batches, isLoading: batchesLoading } = useBatches();
  const { exams, isLoading: examsLoading } = useExams({ limit: 500 });

  const batchList = Array.isArray(batches)
    ? batches
    : (batches as any)?.data || [];

  const examList = Array.isArray(exams) ? exams : [];

  const filteredBatches = batchList.filter((batch: any) =>
    String(batch.name || '')
      .toLowerCase()
      .includes(batchQuery.toLowerCase()),
  );

  const filteredExams = examList.filter((exam: any) => {
    const matchesSearch = String(exam.title || '')
      .toLowerCase()
      .includes(examQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (!selectedBatchIds.length) return true;

    const examBatchIds = [
      exam.batch?._id || exam.batch,
      ...(exam.batches || []).map(
        (batch: any) => batch?._id || batch,
      ),
    ]
      .filter(Boolean)
      .map(String);

    return selectedBatchIds.some((id) =>
      examBatchIds.includes(id),
    );
  });

  const payload = {
    studentStatus,
    batchIds: selectedBatchIds,
    examIds: selectedExamIds,
    from: from || undefined,
    to: to || undefined,
    limit,

    search: debouncedSearch || undefined,

    // New exam attendance filters
    minExams,
    maxExams:
      maxExams.trim() !== ''
        ? Number(maxExams)
        : undefined,
  };

  const filterKey = JSON.stringify(payload);
  const requestedPage = pageSelection.key === filterKey ? pageSelection.page : 1;
  const { data, isFetching, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-academic-leaderboard', payload, requestedPage],
    queryFn: ({ signal }) => ResultService.getAdminAcademicLeaderboard({ ...payload, page: requestedPage }, signal),
    staleTime: 60000,
    refetchOnWindowFocus: false,
    refetchInterval: 120000,
    retry: false,
  });
  const currentPage = data?.page ?? requestedPage;
  const totalPages = data?.totalPages ?? 0;
  const goToPage = (page: number) => setPageSelection({ key: filterKey, page });

  const entries: AcademicEntry[] = data?.data || [];

  const filterSummary = useMemo(() => {
    const batchNames = batchList
      .filter((batch: any) =>
        selectedBatchIds.includes(String(batch._id)),
      )
      .map((batch: any) => batch.name);

    const examTitles = examList
      .filter((exam: any) =>
        selectedExamIds.includes(String(exam._id)),
      )
      .map((exam: any) => exam.title);

    return {
      batches: batchNames.length
        ? batchNames.join(', ')
        : 'All batches',

      exams: examTitles.length
        ? examTitles.join(', ')
        : 'All completed exams',

      dates:
        from || to
          ? `${from || 'start'} to ${to || 'today'}`
          : 'All dates',

      limit: `All matching students`,

      examCount:
        maxExams.trim() !== ''
          ? `${minExams}-${maxExams} exams`
          : `${minExams}+ exams`,
    };
  }, [
    batchList,
    examList,
    selectedBatchIds,
    selectedExamIds,
    from,
    to,
    limit,
    minExams,
    maxExams,
  ]);

  const applyPreset = (
    preset: 'week' | 'month' | 'quarter',
  ) => {
    const now = new Date();

    if (preset === 'week') {
      const start = new Date(now);
      start.setDate(now.getDate() - 7);

      setFrom(toDateInput(start));
      setTo(toDateInput(now));
      return;
    }

    if (preset === 'month') {
      const start = new Date(
        now.getFullYear(),
        now.getMonth() - 1,
        1,
      );

      const end = new Date(
        now.getFullYear(),
        now.getMonth(),
        0,
      );

      setFrom(toDateInput(start));
      setTo(toDateInput(end));
      return;
    }

    const start = new Date(
      now.getFullYear(),
      now.getMonth() - 3,
      1,
    );

    setFrom(toDateInput(start));
    setTo(toDateInput(now));
  };

  const resetFilters = () => {
    setSelectedBatchIds([]);
    setSelectedExamIds([]);

    // Existing leaderboard limit
    setLimit(25);
    setStudentStatus('active');

    // Reset exam attendance filter
    setMinExams(3);
    setMaxExams('');

    setFrom('');
    setTo('');
    setSearch('');
    setBatchQuery('');
    setExamQuery('');
  };

  const handleMinExamsChange = (
    value: string,
  ) => {
    if (value === '') {
      setMinExams(1);
      return;
    }

    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) {
      return;
    }

    const normalizedValue = Math.min(
      Math.max(Math.floor(numericValue), 1),
      500,
    );

    setMinExams(normalizedValue);

    // Make sure max is never smaller than min
    if (
      maxExams.trim() !== '' &&
      Number(maxExams) < normalizedValue
    ) {
      setMaxExams(String(normalizedValue));
    }
  };

  const handleMaxExamsChange = (
    value: string,
  ) => {
    // Empty = unlimited
    if (value === '') {
      setMaxExams('');
      return;
    }

    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) {
      return;
    }

    const normalizedValue = Math.min(
      Math.max(Math.floor(numericValue), minExams),
      500,
    );

    setMaxExams(String(normalizedValue));
  };

  const downloadPdf = async () => {
    if (!entries.length) return;

    setIsDownloading(true);

    try {
      // Export the full filtered ranking, not just the visible page.
      const exportEntries: AcademicEntry[] = [];
      const exportLimit = 500;
      const first = await ResultService.getAdminAcademicLeaderboard({ ...payload, limit: exportLimit, page: 1 });
      const expectedTotal = first.total;
      exportEntries.push(...first.data);
      if (first.totalPages !== Math.ceil(expectedTotal / exportLimit)) throw new Error('Invalid export pagination');
      for (let page = 2; page <= first.totalPages; page++) {
        const next = await ResultService.getAdminAcademicLeaderboard({ ...payload, limit: exportLimit, page });
        if (next.page !== page || next.total !== expectedTotal) throw new Error('Ranking changed during export. Retry.');
        exportEntries.push(...next.data);
      }
      if (exportEntries.length !== expectedTotal || new Set(exportEntries.map(row => String(row.studentId))).size !== expectedTotal) throw new Error('Ranking changed during export. Retry.');
      const { jsPDF } = await import('jspdf');

      const pdf = new jsPDF('p', 'mm', 'a4');

      const margin = 14;

      const pageWidth =
        pdf.internal.pageSize.getWidth();

      const pageHeight =
        pdf.internal.pageSize.getHeight();

      let y = 18;

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(16);
      pdf.text(
        studentStatus === 'active' ? 'Academic Leaderboard' : 'Historical Score Comparison',
        margin,
        y,
      );

      y += 8;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);

      const meta = [
        `Student scope: ${statusLabel}`,
        `Batches: ${filterSummary.batches}`,
        `Exams: ${filterSummary.exams}`,
        `Exam Attendance: ${filterSummary.examCount}`,
        `Date: ${filterSummary.dates}`,
        `Leaderboard: ${filterSummary.limit}`,
        `Generated: ${new Date().toLocaleString()}`,
      ];

      meta.forEach((line) => {
        const wrapped = pdf.splitTextToSize(
          line,
          pageWidth - margin * 2,
        );

        pdf.text(
          wrapped,
          margin,
          y,
        );

        y += wrapped.length * 4.2;
      });

      y += 4;

      const headers = [
        'Rank',
        'Name',
        'ID / Roll',
        'Batches',
        'Exams',
        'Score',
        '%',
      ];

      const widths = [
        14,
        42,
        28,
        38,
        16,
        26,
        16,
      ];

      const drawHeader = () => {
        pdf.setFillColor(
          16,
          185,
          129,
        );

        pdf.rect(
          margin,
          y - 5,
          pageWidth - margin * 2,
          8,
          'F',
        );

        pdf.setTextColor(
          255,
          255,
          255,
        );

        pdf.setFont(
          'helvetica',
          'bold',
        );

        pdf.setFontSize(8);

        let x = margin + 1;

        headers.forEach(
          (header, index) => {
            pdf.text(
              header,
              x,
              y,
            );

            x += widths[index];
          },
        );

        pdf.setTextColor(
          0,
          0,
          0,
        );

        pdf.setFont(
          'helvetica',
          'normal',
        );

        y += 6;
      };

      drawHeader();

      exportEntries.forEach((entry) => {
        if (y > pageHeight - 16) {
          pdf.addPage();

          y = 18;

          drawHeader();
        }

        const row = [
          `#${entry.rank}`,
          (entry.fullName || 'Student') + (entry.accountRestricted ? ' (Restricted)' : ''),
          [
            entry.coachingId,
            entry.omrRoll,
          ]
            .filter(Boolean)
            .join(' / ') || '-',

          (entry.batchNames || [])
            .join(', ') || '-',

          String(entry.examsTaken),

          `${entry.totalObtained}/${entry.totalMarks}`,

          `${Number(
            entry.percentage,
          ).toFixed(2)}%`,
        ];

        let x = margin + 1;
        let rowHeight = 5;

        row.forEach(
          (cell, index) => {
            const wrapped =
              pdf.splitTextToSize(
                String(cell),
                widths[index] - 1,
              );

            rowHeight = Math.max(
              rowHeight,
              wrapped.length * 4,
            );

            pdf.text(
              wrapped,
              x,
              y,
            );

            x += widths[index];
          },
        );

        y += rowHeight + 1.5;
      });

      pdf.save(
        'academic-leaderboard.pdf',
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col gap-6 border-b border-border/50 pb-8 md:flex-row md:items-end md:justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
            <ShieldCheck className="h-4 w-4" />

            <span className="text-[10px] font-black uppercase tracking-[0.3em]">
              Evaluations
            </span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Academic rank</h1>

          <p className="max-w-2xl text-sm text-muted-foreground">
            Rank students automatically by completed, graded exam percentage. No manual publication is required for ranking.
            Filter by batch, exam, date range or attendance. Rankings reflect the selected scope.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={isFetching} onClick={() => void refetch()}>{isFetching ? 'Refreshing…' : 'Refresh rank'}</Button>
        <Button
          onClick={downloadPdf}
          disabled={
            !entries.length || isFetching || isError ||
            isDownloading
          }
          className="h-11 gap-2"
        >
          <Download className="h-4 w-4" />

          {isDownloading
            ? 'Preparing PDF...'
            : 'Download PDF'}
        </Button>
        </div>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div className="min-w-0"><p className="font-medium">{studentStatus === 'active' ? 'Current academic ranking' : 'Historical score comparison'}</p><p className="text-xs text-muted-foreground">{studentStatus === 'active' ? 'Current eligible accounts and enrollments only.' : 'Comparison of recorded scores, not the official active ranking.'} Batch filters use recorded enrollment membership.</p></div>
        <label className="w-full text-sm sm:w-64">Student status<select aria-label="Student status" className="mt-1 min-h-11 w-full rounded-lg border bg-background px-3" value={studentStatus} onChange={e=>setStudentStatus(e.target.value as typeof studentStatus)}><option value="active">Currently eligible</option><option value="restricted">Account restricted</option><option value="all">All recorded students</option></select></label>
      </section>
      {/* Filters */}
      <section className="grid items-start gap-4 xl:grid-cols-[1.1fr_1.1fr_0.8fr]">
        {/* Batches */}
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <Label>
              Batches
            </Label>

            <button
              type="button"
              className="text-[10px] font-bold uppercase tracking-widest text-brand-500"
              onClick={() =>
                setSelectedBatchIds([])
              }
            >
              Clear
            </button>
          </div>

          <Input
            value={batchQuery}
            onChange={(event) =>
              setBatchQuery(
                event.target.value,
              )
            }
            placeholder="Search batches"
            className="mb-3 h-10"
          />

          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {batchesLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : filteredBatches.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No batches found.
              </p>
            ) : (
              filteredBatches.map(
                (batch: any) => (
                  <label
                    key={batch._id}
                    className="flex cursor-pointer items-start gap-2 rounded-xl border border-border/60 px-3 py-2 text-sm"
                  >
                    <Checkbox
                      checked={selectedBatchIds.includes(
                        String(batch._id),
                      )}
                      onCheckedChange={() =>
                        setSelectedBatchIds(
                          (current) =>
                            toggleValue(
                              current,
                              String(
                                batch._id,
                              ),
                            ),
                        )
                      }
                    />

                    <span className="leading-tight">
                      {batch.name}

                      {batch.course?.title ? (
                        <span className="mt-0.5 block text-[11px] text-muted-foreground">
                          {batch.course.title}
                        </span>
                      ) : null}
                    </span>
                  </label>
                )
              )
            )}
          </div>

          <p className="mt-2 text-[11px] text-muted-foreground">
            {selectedBatchIds.length} selected
          </p>
        </div>

        {/* Exams */}
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <Label>
              Exams
            </Label>

            <button
              type="button"
              className="text-[10px] font-bold uppercase tracking-widest text-brand-500"
              onClick={() =>
                setSelectedExamIds([])
              }
            >
              Clear
            </button>
          </div>

          <Input
            value={examQuery}
            onChange={(event) =>
              setExamQuery(
                event.target.value,
              )
            }
            placeholder="Search exams"
            className="mb-3 h-10"
          />

          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
            {examsLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : filteredExams.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No exams found for this filter.
              </p>
            ) : (
              filteredExams.map(
                (exam: any) => (
                  <label
                    key={exam._id}
                    className="flex cursor-pointer items-start gap-2 rounded-xl border border-border/60 px-3 py-2 text-sm"
                  >
                    <Checkbox
                      checked={selectedExamIds.includes(
                        String(exam._id),
                      )}
                      onCheckedChange={() =>
                        setSelectedExamIds(
                          (current) =>
                            toggleValue(
                              current,
                              String(
                                exam._id,
                              ),
                            ),
                        )
                      }
                    />

                    <span className="leading-tight">
                      {exam.title}

                      <span className="mt-0.5 block text-[11px] text-muted-foreground">
                        {exam.status}{' '}
                        {exam.isResultPublished
                          ? '· published'
                          : ''}
                      </span>
                    </span>
                  </label>
                )
              )
            )}
          </div>

          <p className="mt-2 text-[11px] text-muted-foreground">
            {selectedExamIds.length} selected
          </p>
        </div>

        {/* Date / Attendance / Limit */}
        <div className="space-y-5 rounded-2xl border border-border bg-card p-4">
          {/* Date Range */}
          <div>
            <Label>
              Date range
            </Label>

            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  applyPreset('week')
                }
              >
                Last 7 days
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  applyPreset('month')
                }
              >
                Last month
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  applyPreset('quarter')
                }
              >
                Last 3 months
              </Button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={from}
                onChange={(event) =>
                  setFrom(
                    event.target.value,
                  )
                }
              />

              <Input
                type="date"
                value={to}
                onChange={(event) =>
                  setTo(
                    event.target.value,
                  )
                }
              />
            </div>
          </div>

          {/* Exam Attendance */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <Label>
                Exam attendance
              </Label>

              <span className="text-[10px] font-bold uppercase tracking-widest text-brand-500">
                {maxExams.trim() !== ''
                  ? `${minExams}-${maxExams}`
                  : `${minExams}+`}
              </span>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {/* Minimum */}
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Minimum
                </label>

                <Input
                  type="number"
                  min={1}
                  max={500}
                  value={minExams}
                  onChange={(event) =>
                    handleMinExamsChange(
                      event.target.value,
                    )
                  }
                />
              </div>

              {/* Maximum */}
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Maximum
                </label>

                <Input
                  type="number"
                  min={minExams}
                  max={500}
                  placeholder="No limit"
                  value={maxExams}
                  onChange={(event) =>
                    handleMaxExamsChange(
                      event.target.value,
                    )
                  }
                />
              </div>
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Only students who attended at least{' '}
              <span className="font-semibold text-foreground">
                {minExams}
              </span>{' '}
              exam
              {minExams === 1
                ? ''
                : 's'}{' '}
              are included.
            </p>
          </div>

          {/* Leaderboard Limit */}
          <div>
            <Label>
              Rows per page
            </Label>

            <div className="mt-2 flex flex-wrap gap-2">
              {LIMIT_OPTIONS.map(
                (option) => (
                  <Button
                    key={option}
                    type="button"
                    size="sm"
                    variant={
                      limit === option
                        ? 'default'
                        : 'outline'
                    }
                    onClick={() =>
                      setLimit(option)
                    }
                  >
                    {option}
                  </Button>
                ),
              )}
            </div>
          </div>

          {/* Reset */}
          <Button
            type="button"
            variant="ghost"
            className="w-full gap-2"
            onClick={resetFilters}
          >
            <RotateCcw className="h-4 w-4" />
            Reset filters
          </Button>
        </div>
      </section>

      {isError && <p role="alert" className="rounded-xl border border-destructive/30 p-4 text-sm text-destructive">Could not refresh the leaderboard. Results may be out of date. Retry using Refresh rank.</p>}
      {/* Leaderboard */}
      <section className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-lg">
        {/* Leaderboard Header */}
        <div className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black">
              <Trophy className="h-5 w-5 text-brand-500" />
              Ranked students
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {filterSummary.batches}
              {' · '}
              {filterSummary.examCount}
              {' · '}
              {filterSummary.dates}
              {' · '}
              {data?.showing || 0}
              {' of '}
              {data?.total || 0}
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search name, roll, or ID"
              className="h-11 pl-9"
            />
          </div>
        </div>

        {/* Loading */}
        {isLoading ? (
          <div className="space-y-3 p-5 sm:p-7">
            {[1, 2, 3, 4].map(
              (item) => (
                <Skeleton
                  key={item}
                  className="h-16 w-full rounded-xl"
                />
              ),
            )}
          </div>
        ) : isError && !data ? (
          <div className="p-8 text-center"><Button variant="outline" onClick={() => void refetch()}>Retry leaderboard</Button></div>
        ) : entries.length === 0 ? (
          /* Empty state */
          <div className="p-10 text-center text-sm text-muted-foreground">
            No students match these filters.
            Completed, graded, non-practice results
            are required, and students must satisfy
            the selected exam attendance range.
          </div>
        ) : (
          /* Entries */
          <div className="divide-y divide-border">
            {entries.map(
              (entry) => (
                <div
                  key={String(
                    entry.studentId,
                  )}
                  className="flex items-center gap-3 px-4 py-4 sm:gap-5 sm:px-7"
                >
                  {/* Rank */}
                  <div
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-black',
                      entry.rank === 1
                        ? 'bg-amber-500/15 text-amber-500'
                        : 'bg-brand-500/10 text-brand-500',
                    )}
                  >
                    #{entry.rank}
                  </div>

                  {/* Student info */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">
                      {entry.fullName ||
                        'Student'}{entry.accountRestricted && <span className="ml-2 text-xs text-destructive">Restricted</span>}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {entry.examsTaken}{' '}
                      exams ·{' '}
                      {entry.totalObtained}/
                      {entry.totalMarks}
                      {entry.omrRoll
                        ? ` · Roll ${entry.omrRoll}`
                        : ''}
                      {entry.coachingId
                        ? ` · ${entry.coachingId}`
                        : ''}
                    </p>

                    {entry.batchNames?.length ? (
                      <p className="mt-1 truncate text-[11px] text-muted-foreground">
                        {entry.batchNames.join(
                          ', ',
                        )}
                      </p>
                    ) : null}
                  </div>

                  {/* Percentage */}
                  <div className="flex items-center gap-2 text-right">
                    <Medal className="hidden h-4 w-4 text-amber-500 sm:block" />

                    <span className="text-lg font-black text-brand-500">
                      {Number(
                        entry.percentage,
                      ).toFixed(2)}
                      %
                    </span>
                  </div>
                </div>
              ),
            )}
          </div>
        )}
        {totalPages > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4">
          <p className="text-sm text-muted-foreground">Showing {(currentPage - 1) * limit + 1}–{Math.min(currentPage * limit, data.total)} of {data.total}{isFetching ? ' · Refreshing…' : ''}</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={isFetching || currentPage <= 1} onClick={() => goToPage(currentPage - 1)}>Previous</Button>
            <span className="text-sm">Page {currentPage} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={isFetching || currentPage >= totalPages} onClick={() => goToPage(currentPage + 1)}>Next</Button>
          </div>
        </div>}
      </section>
    </div>
  );
}