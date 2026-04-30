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
import { Edit2, Search, Trash2, ArrowRightLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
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
  const [searchTerm, setSearchTerm] = useState('');
  const [transferEnrollment, setTransferEnrollment] = useState<Enrollment | null>(null);

  const filteredEnrollments = enrollments.filter((e) => 
    e.student?.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.batch?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search cross-links by student or cohort..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-11 bg-black rounded-xl border-white/10 focus-visible:border-emerald-500/50"
          />
        </div>
      </div>

      <div className="rounded-[var(--radius-xl)] border border-white/5 bg-white/[0.01] overflow-hidden">
        <Table>
          <TableHeader className="bg-black/40">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Personnel Node</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Cohort Target</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Liquidity Matrix</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Academic Tracking</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredEnrollments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <span className="text-xs font-black uppercase tracking-widest text-muted-foreground/50">No Links Uncovered</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredEnrollments.map((en) => (
                <TableRow key={en._id} className="border-white/5 hover:bg-white/[0.02] transition-colors">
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
                        <span className="text-[9px] uppercase text-muted-foreground w-12 border-b border-white/5 pb-0.5">Total</span>
                        <span className="text-xs font-mono">৳{en.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] uppercase text-emerald-500 w-12">Paid</span>
                        <span className="text-xs font-mono text-emerald-500">৳{en.paidAmount.toLocaleString()}</span>
                      </div>
                      {en.balanceAmount > 0 && (
                         <div className="flex items-center gap-2">
                            <span className="text-[9px] uppercase text-red-400 w-12 border-t border-white/5 pt-0.5 mt-0.5">Due</span>
                            <span className="text-xs font-mono text-red-400 mt-0.5">৳{en.balanceAmount.toLocaleString()}</span>
                         </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-mono text-xs font-bold">{en.progressPercentage}%</span>
                      <div className="w-16 h-1 mt-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${en.progressPercentage}%`}} />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[9px] uppercase tracking-wider border-white/10 ${
                      en.status === 'ACTIVE' || en.status === 'PAID_IN_FULL' ? 'text-emerald-400 bg-emerald-400/10' : 
                      en.status === 'OVERDUE' ? 'text-red-400 bg-red-400/10' : 
                      en.status === 'PENDING' ? 'text-amber-400 bg-amber-400/10' : 
                      'text-muted-foreground bg-white/5'
                    }`}>
                      {en.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onEdit(en)}
                        className="h-8 w-8 hover:bg-emerald-500/10 hover:text-emerald-500"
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
                           title="Transfer Cohort"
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
