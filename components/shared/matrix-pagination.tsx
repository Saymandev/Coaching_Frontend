'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MatrixPaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  label?: string;
}

export function MatrixPagination({
  page,
  totalPages,
  total,
  onPageChange,
  label = "Items"
}: MatrixPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-border dark:border-border/50 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-muted/50 px-4 py-2 rounded-full border border-border dark:border-border/50 shadow-inner">
        BATCH <span className="text-brand-700 dark:text-brand-500">{page}</span> / {totalPages}
        <span className="mx-2 opacity-20">|</span>
        Total {label}: <span className="text-brand-700 dark:text-brand-500">{total}</span>
      </div>

      <div className="flex w-full items-center justify-center gap-1.5 sm:w-auto sm:gap-2">
        <Button
          variant="ghost"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          aria-label="Previous page"
          className="h-10 px-3 sm:px-6 rounded-xl border border-border hover:bg-brand-500/10 hover:text-brand-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all active:scale-95"
        >
          <ChevronLeft className="sm:mr-2 h-3 w-3" /> <span className="hidden sm:inline">Previous</span>
        </Button>

        <div className="flex items-center gap-1">
          {[...Array(totalPages)].map((_, i) => {
            const p = i + 1;
            // Only show limited pages for high-fidelity UX
            if (p === 1 || p === totalPages || (p >= page - 1 && p <= page + 1)) {
              return (
                <Button
                  key={p}
                  variant="ghost"
                  onClick={() => onPageChange(p)}
                  className={cn(
                    "h-10 w-10 rounded-xl text-[10px] font-black transition-all active:scale-90",
                    page === p
                      ? "bg-brand-500 text-black shadow-lg shadow-brand-500/20"
                      : "hover:bg-muted/50 text-muted-foreground"
                  )}
                >
                  {p}
                </Button>
              );
            }
            if (p === 2 || p === totalPages - 1) {
              return <span key={p} className="text-muted-foreground dark:text-muted-foreground/20 px-1 font-black">...</span>;
            }
            return null;
          })}
        </div>

        <Button
          variant="ghost"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          aria-label="Next page"
          className="h-10 px-3 sm:px-6 rounded-xl border border-border hover:bg-brand-500/10 hover:text-brand-500 disabled:opacity-20 text-[10px] font-black uppercase tracking-widest transition-all active:scale-95"
        >
          <span className="hidden sm:inline">Next</span><ChevronRight className="sm:ml-2 h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
