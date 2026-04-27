'use client';

import { useState } from 'react';
import { Batch } from '@/types/batch';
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
import { Edit2, Search, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

interface BatchTableProps {
  batches: Batch[];
  isLoading: boolean;
  onEdit: (batch: Batch) => void;
  onDelete: (id: string) => void;
  isDeletingId?: string;
}

export function BatchTable({ batches, isLoading, onEdit, onDelete, isDeletingId }: BatchTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredBatches = batches.filter((b) => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 w-full md:max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="SCAN COHORTS..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-11 bg-white/5 rounded-xl border-white/10 focus-visible:border-emerald-500/50 uppercase text-[10px] font-black tracking-widest"
          />
        </div>
      </div>

      <div className="rounded-[var(--radius-xl)] border border-white/5 bg-white/[0.01] overflow-x-auto no-scrollbar">
        <Table className="min-w-[800px] md:min-w-full">
          <TableHeader className="bg-black/40">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Cohort Node</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden sm:table-cell">Curriculum</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden md:table-cell">Instructor</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden lg:table-cell">Cap</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 hidden sm:table-cell">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredBatches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <span className="text-xs font-black uppercase tracking-widest text-muted-foreground/50">No Cohorts Found</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredBatches.map((batch) => (
                <TableRow key={batch._id} className="border-white/5 hover:bg-white/[0.02] transition-colors group">
                  <TableCell className="py-4 md:py-5">
                    <div className="flex flex-col">
                      <span className="font-black uppercase tracking-tight text-[11px] md:text-sm truncate">{batch.name}</span>
                      <span className="text-[9px] md:text-[10px] text-muted-foreground line-clamp-1 uppercase font-medium">{batch.days?.join(', ')} @ {batch.startTime}</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell py-4 md:py-5">
                    <span className="text-[10px] md:text-xs font-bold uppercase tracking-tight">{batch.course?.title || 'UNLINKED'}</span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell py-4 md:py-5">
                    <span className="text-[10px] md:text-xs uppercase font-medium text-muted-foreground">{batch.teacher?.user?.fullName || 'UNASSIGNED'}</span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell py-4 md:py-5">
                    <span className="font-mono text-[10px] md:text-xs font-black">{batch.maxStudents}</span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell py-4 md:py-5">
                    <Badge variant="outline" className={`text-[8px] md:text-[9px] uppercase tracking-wider border-white/10 px-1 py-0 ${
                      batch.status === 'ongoing' ? 'text-emerald-400 bg-emerald-400/10' : 
                      batch.status === 'completed' ? 'text-blue-400 bg-blue-400/10' : 
                      'text-amber-400 bg-amber-400/10'
                    }`}>
                      {batch.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right py-4 md:py-5">
                    <div className="flex items-center justify-end gap-2">
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onEdit(batch)}
                        className="h-8 w-8 hover:bg-emerald-500/10 hover:text-emerald-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onDelete(batch._id)}
                        disabled={isDeletingId === batch._id}
                        className="h-8 w-8 hover:bg-red-500/10 hover:text-red-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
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
    </div>
  );
}
