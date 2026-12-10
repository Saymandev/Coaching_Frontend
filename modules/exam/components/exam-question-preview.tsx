'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MathRenderer } from '@/components/ui/math-renderer';
import { ExamService } from '@/services/exam-service';
import { Exam } from '@/types/exam';

export function ExamQuestionPreview({ exam, onClose }: { exam: Exam; onClose: () => void }) {
  const [showAnswers, setShowAnswers] = useState(false);
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['staff-exam-question-preview', exam._id],
    queryFn: () => ExamService.getById(exam._id),
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  const questions = data?.questions ?? [];
  const pdfUrl = data?.pdfUrl && /^https?:\/\//i.test(data.pdfUrl) ? data.pdfUrl : null;
  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="flex max-h-[calc(100dvh-1rem)] max-w-4xl flex-col gap-0 overflow-hidden p-0 sm:p-0">
        <header className="border-b border-border px-4 py-4 pr-14 sm:px-5 sm:pr-14">
          <DialogTitle className="text-lg sm:text-xl">{data?.title ?? exam.title}</DialogTitle>
          <DialogDescription className="mt-1">Question preview · Read only</DialogDescription>
          {data && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <Badge variant="outline">{questions.length} questions in pool</Badge>
            <Badge variant="outline">{data.totalMarks} marks</Badge>
            <Badge variant="outline">{data.durationMinutes} min</Badge>
            {data.questionsToShow > 0 && data.questionsToShow < questions.length && <Badge variant="outline">{data.questionsToShow} shown per exam</Badge>}
          </div>}
        </header>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
          <span className="text-xs text-muted-foreground">Saved question order · no changes to the exam</span>
          <div className="flex flex-wrap gap-2">
            {pdfUrl && <Button asChild size="sm" variant="outline"><a href={pdfUrl} target="_blank" rel="noopener noreferrer">Open question PDF</a></Button>}
            <Button size="sm" variant="outline" disabled={!data} aria-pressed={showAnswers} onClick={() => setShowAnswers(v => !v)}>{showAnswers ? 'Hide answers' : 'Show answers'}</Button>
          </div>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-5">
          {isLoading && [1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
          {isError && <div role="alert" className="space-y-3 p-4"><p>Could not load the saved questions.</p><Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>Retry</Button></div>}
          {data && !questions.length && <p className="p-4 text-sm text-muted-foreground">{pdfUrl ? 'Open the question PDF to view the question paper.' : 'No saved questions found.'}</p>}
          {questions.map((q, index) => <article key={q._id || q.id || index} className="space-y-3 rounded-xl border border-border bg-card p-3 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2 text-sm font-semibold sm:text-base"><span className="shrink-0">{index + 1}.</span><div className="min-w-0 break-words"><MathRenderer content={q.questionText || ''}/></div></div>
              <Badge variant="outline" className="shrink-0">{q.marks} mark{q.marks === 1 ? '' : 's'}</Badge>
            </div>
            {q.questionImageUrl && <img src={q.questionImageUrl} alt={`Question ${index+1}`} loading="lazy" className="max-h-64 max-w-full rounded-md object-contain" />}
            {(q.options || []).length > 0 && <div className="grid gap-2 sm:grid-cols-2">
              {q.options?.map((option, i) => <div key={i} className="flex min-w-0 items-start gap-2 rounded-lg border border-border p-2 text-sm">
                <span className="shrink-0 font-semibold">{String.fromCharCode(65+i)}.</span>
                <div className="min-w-0 break-words"><MathRenderer content={option || ''}/>{q.optionImageUrls?.[i] && <img src={q.optionImageUrls[i]} alt={`Option ${String.fromCharCode(65+i)}`} loading="lazy" className="mt-1 max-h-40 max-w-full object-contain"/>}</div>
              </div>)}
            </div>}
            {showAnswers && <div className="space-y-2 rounded-lg bg-muted p-3 text-sm">
              <div className="font-semibold">Correct answer</div><MathRenderer content={q.correctAnswer || 'Not set'}/>
              {q.isGraceMark && <p>Grace marks enabled</p>}
              {q.explanation && <div><span className="font-semibold">Explanation: </span><MathRenderer content={q.explanation}/></div>}
              {q.explanationImageUrl && <img src={q.explanationImageUrl} alt="Answer explanation" loading="lazy" className="max-h-56 max-w-full object-contain"/>}
            </div>}
          </article>)}
        </div>
        <footer className="flex justify-end border-t border-border p-3 sm:px-5"><Button variant="outline" onClick={onClose}>Close preview</Button></footer>
      </DialogContent>
    </Dialog>
  );
}
