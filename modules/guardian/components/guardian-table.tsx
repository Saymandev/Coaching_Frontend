'use client';

import { useState } from 'react';
import { Guardian } from '@/types/guardian';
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

interface GuardianTableProps {
  guardians: Guardian[];
  isLoading: boolean;
  onEdit: (guardian: Guardian) => void;
  onDelete: (id: string) => void;
  isDeletingId?: string;
}

export function GuardianTable({ guardians, isLoading, onEdit, onDelete, isDeletingId }: GuardianTableProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-[var(--radius-xl)] border border-white/5 bg-white/[0.01] overflow-hidden">
        <Table>
          <TableHeader className="bg-black/40">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Guardian Profile</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-emerald-500 h-12">Contact Link</TableHead>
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
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : guardians.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <span className="text-xs font-black uppercase tracking-widest text-muted-foreground/50">No Guardians Found</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              guardians.map((guardian) => (
                <TableRow key={guardian._id} className="border-white/5 hover:bg-white/[0.02] transition-colors">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{guardian.fullName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-xs">{guardian.email}</span>
                      <span className="text-[10px] text-muted-foreground">{guardian.phoneNumber}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[9px] uppercase tracking-wider border-white/10 ${guardian.isActive ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>
                      {guardian.isActive ? 'Active' : 'Offline'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onEdit(guardian)}
                        className="h-8 w-8 hover:bg-emerald-500/10 hover:text-emerald-500"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onDelete(guardian._id)}
                        disabled={isDeletingId === guardian._id}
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
    </div>
  );
}
