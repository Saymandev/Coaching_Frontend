'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, FileText, Phone } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface DefaultersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaulters: any[];
  isLoading: boolean;
}

export function DefaultersModal({ open, onOpenChange, defaulters, isLoading }: DefaultersModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl bg-background border-border p-0 overflow-hidden">
        <div className="p-6 sm:p-8 space-y-6">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              <Badge variant="outline" className="text-[10px] font-black uppercase tracking-[0.2em] border-red-500/30 text-red-400 bg-red-500/10">
                CRITICAL ALERT
              </Badge>
            </div>
            <DialogTitle className="text-2xl sm:text-3xl font-black uppercase tracking-tighter italic text-foreground flex items-center gap-3">
              Defaulter <span className="text-red-500 text-stroke">Matrix</span>
            </DialogTitle>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-muted-foreground/60 leading-relaxed max-w-xl">
              System scan reveals nodes with active enrollments lacking fulfilled payment protocols. Immediate administrative action recommended.
            </p>
          </DialogHeader>

          <ScrollArea className="h-[400px] w-full rounded-2xl border border-border bg-muted/50">
            <Table>
              <TableHeader className="bg-background/40 sticky top-0 backdrop-blur-md">
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-red-500">Subject Identity</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-red-500 hidden sm:table-cell">Contact Vector</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-red-500">Unresolved Protocols</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i} className="border-border/50">
                      <TableCell><Skeleton className="h-10 w-[200px]" /></TableCell>
                      <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-full" /></TableCell>
                    </TableRow>
                  ))
                ) : defaulters?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3 opacity-50">
                        <CheckCircle2 className="h-8 w-8 text-brand-500" />
                        <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Zero Defaulters Detected</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  defaulters?.map((enrollment: any) => (
                    <TableRow key={enrollment._id} className="border-border/50 hover:bg-muted/50 transition-colors group">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-black uppercase tracking-tight text-[11px] sm:text-sm">{enrollment.student?.user?.fullName || 'Unknown Student'}</span>
                          <span className="font-mono text-[9px] text-muted-foreground">{enrollment.student?.user?.phone || 'No Phone'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3 text-muted-foreground/40" />
                          <span className="text-[10px] font-bold text-muted-foreground tracking-widest">{enrollment.student?.user?.phone || 'No Contact'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2 bg-red-500/5 border border-red-500/20 p-2 rounded-lg">
                            <AlertCircle className="h-3 w-3 text-red-500 shrink-0" />
                            <span className="text-[9px] sm:text-[10px] font-bold text-red-400 uppercase tracking-widest leading-tight">
                              {enrollment.batch?.name || 'Unknown Batch'}
                            </span>
                            <Badge className="ml-auto bg-red-500 text-black text-[8px] font-black uppercase tracking-widest hover:bg-red-600 shrink-0">
                              Due: ৳{enrollment.balanceAmount}
                            </Badge>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CheckCircle2(props: any) {
  return (
    <svg 
      {...props}
      xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m9 12 2 2 4-4"/>
    </svg>
  );
}
