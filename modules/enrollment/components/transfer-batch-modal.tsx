'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Enrollment } from '@/types/enrollment';
import { Batch } from '@/types/batch';
import { BatchService } from '@/services/batch-service';
import { ArrowRightLeft, AlertCircle } from 'lucide-react';

interface TransferBatchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enrollment: Enrollment | null;
  onTransfer: (enrollmentId: string, targetBatchId: string) => Promise<void>;
  isTransferring: boolean;
}

export function TransferBatchModal({ open, onOpenChange, enrollment, onTransfer, isTransferring }: TransferBatchModalProps) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [batchSearch, setBatchSearch] = useState('');
  const [batchError, setBatchError] = useState(false);
  const [isLoadingBatches, setIsLoadingBatches] = useState(false);

  useEffect(() => {
    if (!open || !enrollment) return;
    let active = true;
    setSelectedBatchId('');
    setBatchSearch('');
    setBatches([]);
    setBatchError(false);
    setIsLoadingBatches(true);
    BatchService.getAll()
      .then((items) => { if (active) setBatches(items); })
      .catch(() => { if (active) setBatchError(true); })
      .finally(() => { if (active) setIsLoadingBatches(false); });
    return () => { active = false; };
  }, [open, enrollment]);

  const handleTransfer = async () => {
    if (!enrollment || !selectedBatchId) return;
    if (isTransferring) return;
    await onTransfer(enrollment._id, selectedBatchId);
    onOpenChange(false);
  };

  if (!enrollment) return null;

  const currentBatchId = typeof enrollment.batch === 'object' ? enrollment.batch?._id : enrollment.batch;
  const availableBatches = batches.filter((batch) => batch._id !== currentBatchId);
  const query = batchSearch.trim().toLocaleLowerCase();
  const matchingBatches = availableBatches.filter((batch) =>
    `${batch.name} ${batch.course?.title || ''}`.toLocaleLowerCase().includes(query)
  );
  // Keep the selected value visible when the user changes the search.
  const selectedBatch = availableBatches.find((batch) => batch._id === selectedBatchId);
  const options = selectedBatch && !matchingBatches.some((batch) => batch._id === selectedBatchId)
    ? [selectedBatch, ...matchingBatches] : matchingBatches;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-card border-border text-foreground shadow-2xl shadow-blue-500/10">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-black uppercase tracking-widest text-blue-400">
            <ArrowRightLeft className="h-5 w-5" /> Batch Transfer
          </DialogTitle>
          <DialogDescription className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground/80">
            Reassign student to a new operational cohort.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-2">
          <div className="space-y-2 p-4 bg-muted/50 rounded-xl border border-border/50">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Current Status</h4>
            <div className="flex flex-col gap-1">
              <span className="font-bold">{enrollment.student?.user?.fullName}</span>
              <span className="text-xs text-blue-400">{enrollment.batch?.name}</span>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="transfer-batch-search" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Target Batch</label>
            <Input
              id="transfer-batch-search"
              placeholder="Search by batch or course name..."
              value={batchSearch}
              onChange={(event) => setBatchSearch(event.target.value)}
              disabled={isLoadingBatches || isTransferring}
              className="h-11"
            />
            {batchError && <p role="alert" className="text-sm text-red-400">Could not load batches. Close and reopen to try again.</p>}
            {!isLoadingBatches && !batchError && matchingBatches.length === 0 && (
              <p role="status" className="text-sm text-muted-foreground">No matching batches.</p>
            )}
            <Select value={selectedBatchId} onValueChange={setSelectedBatchId} disabled={isLoadingBatches || isTransferring}>
              <SelectTrigger className="bg-background/50 border-border h-12 rounded-xl focus:ring-blue-500/50">
                <SelectValue placeholder={isLoadingBatches ? "Scanning cohorts..." : "Select target cohort"} />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border text-foreground max-h-[200px]">
                {options.map((batch) => (
                  <SelectItem key={batch._id} value={batch._id} className="focus:bg-muted focus:text-blue-400">
                    <div className="flex flex-col gap-1">
                       <span className="font-bold">{batch.name}</span>
                       <span className="text-[9px] text-muted-foreground uppercase">{batch.course?.title}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-3 mt-2">
            <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
            <div className="flex flex-col gap-1">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500">Financial Integrity Advisory</h4>
               <p className="text-[9px] text-muted-foreground uppercase leading-relaxed font-semibold">
                 Fees, payments and discounts stay unchanged. Same-course transfers keep learning progress. For a different course, previous progress is archived and the new course starts at 0%. Any price adjustment or refund must be handled separately in the Financial Ledger.
               </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)}
            className="text-[10px] font-black uppercase tracking-widest hover:bg-muted/50"
            disabled={isTransferring}
          >
            Abort
          </Button>
          <Button 
            onClick={handleTransfer} 
            disabled={!selectedBatchId || isTransferring}
            className="bg-blue-500 hover:bg-blue-600 text-black text-[10px] font-black uppercase tracking-widest px-6 shadow-lg shadow-blue-500/20"
          >
            {isTransferring ? 'Transferring...' : 'Execute Transfer'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
