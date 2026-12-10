'use client';

import { useState } from 'react';
import { Enrollment } from '@/types/enrollment';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Search, Trash2, ArrowRightLeft, History } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { TransferBatchModal } from './transfer-batch-modal';

interface EnrollmentTableProps {
  enrollments: Enrollment[];
  isLoading: boolean;
  onEdit: (enrollment: Enrollment) => void;
  onDelete: (id: string) => void;
  isDeletingId?: string;
  onTransfer?: (enrollmentId: string, targetBatchId: string) => Promise<void>;
  isTransferring?: boolean;
}

export function EnrollmentTable({ enrollments, isLoading, onEdit, onDelete, isDeletingId, onTransfer, isTransferring = false }: EnrollmentTableProps) {
  const [historyEnrollment, setHistoryEnrollment] = useState<Enrollment | null>(null);
  const [transferEnrollment, setTransferEnrollment] = useState<Enrollment | null>(null);

  return (
    <div className="space-y-4">
      <div className="rounded-[var(--radius-xl)] border border-border/50 bg-muted/30 overflow-hidden">
        <Table>
          <TableHeader className="bg-background/40">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12">Student Profile</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12">Batch Target</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12">Liquidity Matrix</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12">Academic Tracking</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-brand-500 h-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-border/50">
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : enrollments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <span className="text-xs font-black uppercase tracking-widest text-muted-foreground/50">No Links Uncovered</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              enrollments.map((en) => (
                <TableRow key={en._id} className="border-border/50 hover:bg-muted/50 transition-colors">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm tracking-tight">{en.student?.user?.fullName || 'Disconnected Node'}</span>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                        {en.enrollmentType === 'onlinePurchase' ? 'ONLINE PURCHASE' : en.enrollmentType.toUpperCase()} // {en.modalityChoice}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-xs tracking-tight">{en.batch?.name || 'Unassigned'}</span>
                      <span className="text-[10px] text-muted-foreground">{en.batch?.course?.title}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] uppercase text-muted-foreground w-12 border-b border-border/50 pb-0.5">Total</span>
                        <span className="text-xs font-mono">৳{en.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] uppercase text-brand-500 w-12">Paid</span>
                        <span className="text-xs font-mono text-brand-500">৳{en.paidAmount.toLocaleString()}</span>
                      </div>
                      {en.balanceAmount > 0 && en.overdueDate && <div className="mt-1 text-xs text-muted-foreground">Due by {new Date(en.overdueDate).toLocaleDateString('en-GB', {timeZone:'Asia/Dhaka'})}{en.paymentRestrictionActive ? <span className="ml-1 font-medium text-red-500">· Restricted</span> : en.autoRestrictOnOverdue ? ' · Auto restriction' : ''}</div>}
                      {en.balanceAmount > 0 && (
                         <div className="flex items-center gap-2">
                            <span className="text-[9px] uppercase text-red-400 w-12 border-t border-border/50 pt-0.5 mt-0.5">Due</span>
                            <span className="text-xs font-mono text-red-400 mt-0.5">৳{en.balanceAmount.toLocaleString()}</span>
                         </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-mono text-xs font-bold">{en.progressPercentage}%</span>
                      <div className="w-16 h-1 mt-1 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-brand-500" style={{ width: `${en.progressPercentage}%`}} />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[9px] uppercase tracking-wider border-border ${
                      en.status === 'ACTIVE' || en.status === 'PAID_IN_FULL' ? 'text-brand-400 bg-brand-400/10' : 
                      en.status === 'OVERDUE' ? 'text-red-400 bg-red-400/10' : 
                      en.status === 'PENDING' ? 'text-amber-400 bg-amber-400/10' : 
                      'text-muted-foreground bg-muted/50'
                    }`}>
                      {en.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                       {!!en.paymentRestrictionHistory?.length && <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Payment restriction history" title="Payment restriction history" onClick={() => setHistoryEnrollment(en)}><History className="h-4 w-4" /></Button>}
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onEdit(en)}
                        className="h-8 w-8 hover:bg-brand-500/10 hover:text-brand-500"
                        title="Calibrate Enrollment"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      {onTransfer && (
                         <Button 
                           variant="ghost" 
                           size="icon" 
                           onClick={() => setTransferEnrollment(en)}
                           className="h-8 w-8 hover:bg-blue-500/10 hover:text-blue-500"
                           title="Transfer Batch"
                         >
                           <ArrowRightLeft className="h-4 w-4" />
                         </Button>
                      )}
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onDelete(en._id)}
                        disabled={isDeletingId === en._id}
                        className="h-8 w-8 hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!historyEnrollment} onOpenChange={open => { if (!open) setHistoryEnrollment(null); }}>
        <DialogContent><DialogTitle>Payment restriction history</DialogTitle><DialogDescription>{historyEnrollment?.student?.user?.fullName} · {historyEnrollment?.batch?.name}</DialogDescription>
          <div className="max-h-[55vh] space-y-2 overflow-y-auto">{[...(historyEnrollment?.paymentRestrictionHistory || [])].reverse().map((event,index) => <div key={index} className="rounded-lg border border-border p-3"><div className="flex items-center justify-between gap-2"><Badge variant="outline">{event.event === 'restricted' ? 'Restricted' : 'Access restored'}</Badge><span className="text-xs text-muted-foreground">{new Date(event.at).toLocaleString('en-GB',{timeZone:'Asia/Dhaka'})}</span></div><p className="mt-2 text-sm">{event.reason}</p></div>)}</div>
        </DialogContent>
      </Dialog>
      {onTransfer && (
        <TransferBatchModal 
          open={!!transferEnrollment}
          onOpenChange={(open) => !open && setTransferEnrollment(null)}
          enrollment={transferEnrollment}
          onTransfer={onTransfer}
          isTransferring={isTransferring}
        />
      )}
    </div>
  );
}
