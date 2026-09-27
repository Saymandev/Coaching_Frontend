'use client';

import { useAnalytics } from '@/hooks/api/use-analytics';
import { 
  CreditCard, 
  TrendingUp, 
  ShieldCheck,
  Zap,
  BarChart3,
  Search,
  ChevronRight,
  FileText,
  Download,
  Calendar,
  Award,
  Wallet,
  ArrowUpRight,
  Printer,
  History,
  User as UserIcon,
  X,
  Plus,
  Minus,
  TrendingDown,
  Receipt,
  ArrowDownRight,
  ArrowUpRight as ArrowUpRightIcon,
  Info,
  Star
} from 'lucide-react';
import { useState, useRef } from 'react';
import { useStudents } from '@/hooks/api/use-students';
import { useFinancialRecords } from '@/hooks/api/use-financial-records';
import { AnalyticsService } from '@/services/analytics-service';
import { UploadService } from '@/services/upload-service';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MatrixPagination } from '@/components/shared/matrix-pagination';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function ReportsPage() {
  const queryClient = useQueryClient();
  const { stats, revenueTrends, isLoading: isAnalyticsLoading } = useAnalytics();
  const { students } = useStudents({ limit: 1000 });
  const { createRecord } = useFinancialRecords();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [reportType, setReportType] = useState<'academic' | 'financial'>('academic');
  
  const [page, setPage] = useState(1);
  const limit = 15;

  // Audit Suite State
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch Institutional Profitability
  const { data: profitability, isLoading: isProfitLoading } = useQuery({
    queryKey: ['institutional-profitability'],
    queryFn: AnalyticsService.getInstitutionProfitability,
  });

  // Fetch Global Tactical Ledger
  const { data: globalLedger, isLoading: isLedgerLoading } = useQuery({
    queryKey: ['global-ledger'],
    queryFn: AnalyticsService.getGlobalLedger,
  });

  // Fetch Comprehensive Report
  const { data: report, isLoading: isReportLoading } = useQuery({
    queryKey: ['student-report', selectedStudentId],
    queryFn: () => selectedStudentId ? AnalyticsService.getStudentReport(selectedStudentId) : null,
    enabled: !!selectedStudentId,
  });

  const filteredStudents = searchQuery.length > 1 
    ? students.filter(s => 
        (s.user as any)?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.studentId?.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleFinancialOperation = async (e: React.FormEvent<HTMLFormElement>, type: 'EXPENSE' | 'WITHDRAWAL') => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      let attachmentUrl = '';
      if (receiptFile) {
        const uploadRes = await UploadService.uploadFile(receiptFile);
        attachmentUrl = uploadRes.url;
      }

      await createRecord.mutateAsync({
        title: formData.get('title') as string,
        amount: Number(formData.get('amount')),
        type,
        category: formData.get('category') as string || 'General',
        attachmentUrl,
        date: new Date().toISOString(),
      });

      setIsExpenseModalOpen(false);
      setIsWithdrawModalOpen(false);
      setReceiptFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      queryClient.invalidateQueries({ queryKey: ['institutional-profitability'] });
      queryClient.invalidateQueries({ queryKey: ['global-ledger'] });
    } catch (error) {
      console.error('Financial operation failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!report) return;
    
    try {
      const domtoimage = (await import('dom-to-image-more' as any)).default;
      const { jsPDF } = await import('jspdf');
      const element = document.getElementById('pdf-transcript-layer');
      
      if (!element) return;

      // Professional White Capture
      const dataUrl = await domtoimage.toPng(element, {
        bgcolor: '#ffffff',
        quality: 1,
        width: 1200, 
        style: {
          'border-radius': '0',
          'padding': '0',
          'background': 'white',
          'color': 'black',
          'box-shadow': 'none',
          'text-shadow': 'none',
          'transition': 'none',
          'transform': 'none'
        }
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      const img = new Image();
      img.src = dataUrl;
      await new Promise((resolve) => (img.onload = resolve));
      
      const imgWidth = pdfWidth;
      const imgHeight = (img.height * pdfWidth) / img.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = -(imgHeight - heightLeft);
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      pdf.save(`${report.profile.fullName.replace(/\s+/g, '_')}_Academic_Audit.pdf`);
    } catch (error) {
      console.error('PDF Precision Result: Failed:', error);
      window.print();
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-1000 pb-12 sm:pb-20">
      {/* BATCH Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-5 sm:gap-6 border-b border-border/50 pb-6 sm:pb-8 no-print">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Module: Intelligence</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none text-foreground">
            Institutional  <span className="text-brand-500 not-italic">Reports</span>
          </h1>
          <div className="max-w-full flex items-center gap-2 text-[9px] sm:text-xs font-bold text-muted-foreground uppercase tracking-[0.12em] sm:tracking-widest bg-muted/50 py-1 px-3 rounded-full border border-border/50 w-fit">
            Audit Engine <ChevronRight className="h-3 w-3" /> STUDENT Diagnostics
          </div>
        </div>

        <div className="w-full md:w-auto">
           <div className="relative w-full md:w-72 group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-brand-500 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search Student ID or Name..."
                className="w-full h-14 pl-12 pr-4 rounded-2xl bg-muted/50 border border-border text-[10px] uppercase font-black tracking-widest focus:border-brand-500/50 outline-none transition-all text-foreground"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              
              {filteredStudents.length > 0 && (
                <div className="absolute top-16 left-0 w-full bg-card border border-border rounded-2xl p-2 z-50 shadow-2xl overflow-hidden animate-in slide-in-from-top-2">
                  {filteredStudents.map((student) => (
                    <button
                      key={student._id}
                      onClick={() => {
                        setSelectedStudentId(student._id);
                        setSearchQuery('');
                      }}
                      className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 rounded-xl transition-all text-left group"
                    >
                      <div className="h-8 w-8 rounded-lg bg-brand-500/10 flex items-center justify-center border border-brand-500/20 group-hover:bg-brand-500 group-hover:border-brand-500 transition-all">
                        <UserIcon className="h-4 w-4 text-brand-500 group-hover:text-black transition-all" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase text-foreground">{(student.user as any)?.fullName}</span>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">{student.studentId}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 no-print">
         <div className="p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-brand-500 text-black space-y-4 relative overflow-hidden group shadow-2xl shadow-brand-500/10">
            <div className="absolute top-0 right-0 p-16 bg-muted/50 rounded-full blur-2xl group-hover:scale-125 transition-transform" />
            <div className="flex justify-between items-start relative z-10">
               <div className="h-10 w-10 rounded-xl bg-background/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5" />
               </div>
               <span className="text-[9px] font-black uppercase tracking-widest bg-background/10 px-2 py-1 rounded-full">Net Profit</span>
            </div>
            <div className="space-y-1 relative z-10">
               <h4 className="text-3xl font-black italic tracking-tighter leading-none">
                 ৳{profitability?.netProfit.toLocaleString() || '0'}
               </h4>
               <p className="text-[9px] font-bold uppercase opacity-60">Total Accrued Margin</p>
            </div>
         </div>

         <div className="p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-white/[0.03] border border-border/50 space-y-4 shadow-xl">
            <div className="flex justify-between items-start">
               <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <ArrowUpRightIcon className="h-5 w-5 text-blue-500" />
               </div>
               <span className="text-[9px] font-black uppercase tracking-widest text-blue-500">Incomes</span>
            </div>
            <div className="space-y-1">
               <h4 className="text-3xl font-black italic tracking-tighter leading-none text-foreground">
                 ৳{profitability?.totalIncome.toLocaleString() || '0'}
               </h4>
               <p className="text-[9px] font-bold uppercase text-muted-foreground">Aggregate Revenue Inflow</p>
            </div>
         </div>

         <div className="p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-white/[0.03] border border-border/50 space-y-4 shadow-xl">
            <div className="flex justify-between items-start">
               <div className="h-10 w-10 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20">
                  <TrendingDown className="h-5 w-5 text-red-500" />
               </div>
               <span className="text-[9px] font-black uppercase tracking-widest text-red-500">Expenses</span>
            </div>
            <div className="space-y-1">
               <h4 className="text-3xl font-black italic tracking-tighter leading-none text-foreground">
                 ৳{profitability?.totalExpenses.toLocaleString() || '0'}
               </h4>
               <p className="text-[9px] font-bold uppercase text-muted-foreground">Institutional Outgoings</p>
            </div>
         </div>

         <div className="p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-white text-black space-y-4 shadow-xl shadow-white/5">
            <div className="flex justify-between items-start">
               <div className="h-10 w-10 rounded-xl bg-background/5 flex items-center justify-center border border-black/10">
                  <Wallet className="h-5 w-5" />
               </div>
               <span className="text-[9px] font-black uppercase tracking-widest text-black/40">Vault Balance</span>
            </div>
            <div className="space-y-1">
               <h4 className="text-3xl font-black italic tracking-tighter leading-none">
                 ৳{profitability?.liquidCash.toLocaleString() || '0'}
               </h4>
               <p className="text-[9px] font-bold uppercase opacity-60">Disposable Liquid Capital</p>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8 no-print">
         <div className="lg:col-span-2 p-4 sm:p-8 lg:p-10 rounded-[2rem] sm:rounded-[3rem] bg-muted/50 border border-border/50 space-y-6 sm:space-y-8 min-h-[480px] sm:min-h-[600px] flex flex-col shadow-2xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center shrink-0">
               <div className="space-y-1">
                 <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.4em] text-brand-500">Unified Tactical Ledger</h3>
                 <p className="text-[9px] font-bold text-muted-foreground uppercase">Income, Costs & Withdrawals Matrix</p>
               </div>
               <div className="grid grid-cols-2 gap-2 sm:flex">
                 <button onClick={() => setIsExpenseModalOpen(true)} className="h-10 px-3 sm:px-4 rounded-xl bg-red-500/10 text-red-500 text-[8px] sm:text-[9px] font-black uppercase tracking-[0.06em] sm:tracking-widest border border-red-500/20 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-500/5">
                    <Minus className="h-3 w-3" /> Record Expense
                 </button>
                 <button onClick={() => setIsWithdrawModalOpen(true)} className="h-10 px-3 sm:px-4 rounded-xl bg-muted text-foreground text-[8px] sm:text-[9px] font-black uppercase tracking-[0.06em] sm:tracking-widest border border-border hover:bg-accent transition-all flex items-center justify-center gap-2">
                    <ArrowDownRight className="h-3 w-3" /> Withdraw
                 </button>
               </div>
            </div>

            <div className="flex-1 overflow-x-auto custom-scrollbar">
               <table className="min-w-[700px] w-full text-left border-collapse text-foreground">
                  <thead className="bg-muted/50 sticky top-0 z-20">
                     <tr>
                        <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground rounded-tl-2xl">Ledger Date</th>
                        <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Resource / Event</th>
                        <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-center">Inflow/Outflow</th>
                        <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-right rounded-tr-2xl">Sync Result</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                     {isLedgerLoading ? (
                       <tr>
                         <td colSpan={4} className="py-20 text-center animate-pulse">
                           <span className="text-[10px] font-black uppercase tracking-widest opacity-20">Processing Synchronization Protocol...</span>
                         </td>
                       </tr>
                     ) : !globalLedger || globalLedger.length === 0 ? (
                       <tr>
                         <td colSpan={4} className="py-20 text-center">
                           <span className="text-[10px] font-black uppercase tracking-widest opacity-10">No Operational Data Detected in Ledger</span>
                         </td>
                       </tr>
                     ) : globalLedger.slice((page - 1) * limit, page * limit).map((tx: any, i: number) => (
                       <tr key={i} className="hover:bg-muted/50 transition-all group">
                          <td className="py-5 px-6">
                             <div className="flex gap-3 items-center">
                                <div className={cn(
                                  "h-8 w-8 rounded-lg flex items-center justify-center border",
                                  tx.type === 'INCOME' ? "bg-brand-500/10 border-brand-500/20 text-brand-500" : 
                                  tx.type === 'WITHDRAWAL' ? "bg-muted border-border text-foreground" :
                                  "bg-red-500/10 border-red-500/20 text-red-500"
                                )}>
                                   {tx.type === 'INCOME' ? <TrendingUp className="h-4 w-4" /> : 
                                    tx.type === 'WITHDRAWAL' ? <ArrowDownRight className="h-4 w-4" /> : 
                                    <TrendingDown className="h-4 w-4" />}
                                </div>
                                <div className="flex flex-col">
                                   <span className="text-[10px] font-black text-foreground">{format(new Date(tx.date), 'MMM dd, yyyy')}</span>
                                   <span className="text-[8px] font-bold text-muted-foreground uppercase">{format(new Date(tx.date), 'HH:mm')} PROTOCOL</span>
                                </div>
                             </div>
                          </td>
                          <td className="py-5 px-6">
                             <div className="flex flex-col">
                                <span className="text-xs font-black uppercase tracking-tight text-foreground group-hover:text-brand-500 transition-colors">{tx.title}</span>
                                <div className="flex gap-2 items-center">
                                  <span className="text-[8px] font-black text-muted-foreground uppercase opacity-40">{tx.category}</span>
                                  {tx.attachmentUrl && (
                                    <a href={tx.attachmentUrl} target="_blank" rel="noreferrer" className="text-[8px] font-black text-blue-400 uppercase flex items-center gap-1 hover:underline">
                                      <Receipt className="h-2.5 w-2.5" /> View Receipt
                                    </a>
                                  )}
                                </div>
                             </div>
                          </td>
                          <td className="py-5 px-6 text-center">
                             <span className={cn(
                               "text-xs font-black italic",
                               tx.type === 'INCOME' ? "text-brand-500" : "text-red-500"
                             )}>
                               {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()}
                             </span>
                          </td>
                          <td className="py-5 px-6 text-right">
                             <span className={cn(
                               "px-3 py-1 rounded-full text-[9px] font-black uppercase border",
                               tx.type === 'INCOME' ? "bg-brand-500/10 text-brand-500 border-brand-500/10" : 
                               tx.type === 'WITHDRAWAL' ? "bg-muted text-foreground border-border" : 
                               "bg-red-500/10 text-red-500 border-red-500/10"
                             )}>
                               {tx.type} Verified
                             </span>
                          </td>
                       </tr>
                     ))}
                   </tbody>
                </table>
             </div>
             {globalLedger && globalLedger.length > limit && (
               <div className="pt-4 border-t border-border/50">
                 <MatrixPagination 
                   page={page}
                   totalPages={Math.ceil(globalLedger.length / limit)}
                   total={globalLedger.length}
                   onPageChange={setPage}
                   label="Transactions"
                 />
               </div>
             )}
          </div>

         <div className="space-y-6">
            <div className="p-6 sm:p-10 rounded-[2rem] sm:rounded-[3rem] bg-brand-500 text-black flex flex-col justify-between min-h-[280px] sm:min-h-[300px] relative overflow-hidden group shadow-2xl">
               <div className="absolute top-0 right-0 p-24 bg-muted rounded-full blur-2xl group-hover:scale-110 transition-transform" />
               <div className="space-y-4 relative z-10">
                  <div className="h-10 w-10 rounded-xl bg-background/20 flex items-center justify-center">
                     <ShieldCheck className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-60 italic text-black">Institutional Integrity</span>
                  <p className="text-xl font-black leading-tight max-w-[90%] uppercase tracking-tighter italic text-black">
                    Certified Financial  Auditing Protocol  v4.0.0
                  </p>
                  <p className="text-[10px] font-bold opacity-60 leading-relaxed uppercase text-black">
                    Every transaction is hashed and indexed for full administrative transparency.
                  </p>
               </div>
               <div className="relative z-10">
                   <div className="h-12 w-full rounded-2xl bg-background border border-border flex items-center justify-center gap-3">
                     <Zap className="h-4 w-4 text-brand-500 animate-pulse" />
                     <span className="text-[9px] font-black uppercase tracking-widest text-brand-500">Live Encryption: active</span>
                   </div>
               </div>
            </div>

            <div className="p-6 sm:p-10 rounded-[2rem] sm:rounded-[3rem] bg-white/[0.03] border border-border/50 space-y-6 shadow-xl text-foreground">
               <div className="flex items-center gap-3">
                  <History className="h-5 w-5 text-brand-500" />
                  <h3 className="text-xs font-black uppercase tracking-widest">Rapid Analytics</h3>
               </div>
               
               <div className="space-y-3">
                  <div className="p-6 rounded-[2rem] bg-muted/50 border border-border/50 space-y-3">
                     <div className="flex justify-between items-center text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                        <span>Withdrawal Burn Rate</span>
                        <Info className="h-3 w-3" />
                     </div>
                     <div className="h-2 w-full bg-muted/50 rounded-full overflow-hidden text-foreground">
                        <div 
                          className="h-full bg-white transition-all duration-1000" 
                          style={{ width: profitability?.netProfit > 0 ? `${Math.min(100, (profitability.totalWithdrawals / profitability.netProfit) * 100)}%` : '0%' }}
                        />
                     </div>
                     <div className="flex justify-between text-[9px] font-black uppercase text-muted-foreground/50">
                        <span>Reinvested Portfolio</span>
                        <span>{profitability?.netProfit > 0 ? ((profitability.totalWithdrawals / profitability.netProfit) * 100).toFixed(1) : 0}% Withdrawn</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>

      <Dialog open={!!selectedStudentId} onOpenChange={() => setSelectedStudentId(null)}>
        <DialogContent className="w-[calc(100%-1rem)] sm:w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col bg-background border-border p-0 rounded-[1.5rem] sm:rounded-[2.5rem]">
          <DialogHeader className="p-5 sm:p-8 border-b border-border shrink-0">
             <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
                <div className="space-y-1">
                   <DialogTitle className="text-2xl font-black uppercase tracking-tighter italic text-foreground">
                     Student <span className="text-brand-500">Profile Report</span>
                   </DialogTitle>
                   <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">STUDENT Identification Protocol: {report?.profile?.studentId}</p>
                </div>
                <div className="flex gap-4 no-print">
                   <button 
                     onClick={handleDownloadPDF}
                     className="h-10 px-6 rounded-xl bg-muted text-foreground text-[9px] font-black uppercase tracking-widest border border-border hover:bg-white/15 transition-all flex items-center gap-2"
                   >
                     <Download className="h-3.5 w-3.5" /> Download PDF
                   </button>
                </div>
             </div>
          </DialogHeader>

          {/* SCREEN VIEW: PREMIUM DARK UI */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-background custom-scrollbar text-foreground">
            {isReportLoading ? (
              <div className="h-full flex items-center justify-center">
                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
              </div>
            ) : report && (
              <div className="space-y-10">
                  <div className="flex flex-col gap-5 sm:flex-row sm:justify-between sm:items-center bg-muted/50 p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-border">
                     <div className="flex gap-4 sm:gap-6 items-center min-w-0">
                        <div className="h-14 w-14 sm:h-20 sm:w-20 shrink-0 rounded-2xl sm:rounded-[2rem] bg-brand-500 flex items-center justify-center text-black">
                           <UserIcon className="h-10 w-10" />
                        </div>
                        <div className="space-y-1">
                           <h2 className="text-xl sm:text-3xl break-words font-black uppercase tracking-tighter italic text-foreground">{report.profile.fullName}</h2>
                           <div className="flex flex-wrap gap-2 sm:gap-3">
                              <span className="text-[10px] font-black text-brand-500 uppercase bg-brand-500/10 py-1 px-3 rounded-full border border-brand-500/20">{report.profile.batch}</span>
                              <span className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest">{report.profile.studentId}</span>
                           </div>
                        </div>
                     </div>
                     <div className="text-left sm:text-right">
                        <div className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-widest mb-1">Intelligence XP</div>
                        <div className="text-4xl font-black text-brand-500 italic">{report.academic.totalXP || 0}</div>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
                     {[
                       { label: "Global Rank", value: `#${report.academic.globalRank || 'N/A'}`, icon: Award, color: "text-amber-500" },
                       { label: "Avg Marks", value: `${(report.academic.averagePercentage || 0).toFixed(2)}%`, icon: Zap, color: "text-blue-500" },
                       { label: "Current Tier", value: report.academic.tier || 'PROBATION', icon: ShieldCheck, color: "text-brand-500" }
                     ].map((stat, i) => (
                       <div key={i} className="p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] bg-white/[0.03] border border-border/50 space-y-3">
                          <div className="flex justify-between items-center">
                             <stat.icon className={cn("h-4 w-4", stat.color)} />
                             <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">{stat.label}</span>
                          </div>
                          <div className="text-2xl font-black uppercase italic tracking-tighter text-foreground">{stat.value}</div>
                       </div>
                     ))}
                  </div>

                  <div className="space-y-6">
                     <h3 className="text-xs font-black uppercase tracking-[0.3em] text-brand-500">Academic History</h3>
                     <div className="overflow-x-auto rounded-[1.5rem] sm:rounded-[2rem] border border-border/50">
                        <table className="min-w-[620px] w-full text-left border-collapse">
                           <thead className="bg-muted/50">
                              <tr>
                                 <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground">Exam Name</th>
                                 <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-center">Marks</th>
                                 <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-center">Percentage</th>
                                 <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-muted-foreground text-right">Date</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-white/5">
                              {(report.academic.history || []).map((exam: any, i: number) => (
                                 <tr key={i} className="hover:bg-muted/50 transition-all">
                                    <td className="py-5 px-6 text-xs font-black uppercase italic text-foreground">{exam.examTitle}</td>
                                    <td className="py-5 px-6 text-center font-black text-xs text-brand-500">{exam.marksObtained}/{exam.totalMarks}</td>
                                    <td className="py-5 px-6 text-center">
                                       <span className="text-[10px] font-black text-foreground bg-muted/50 py-1 px-3 rounded-full">{exam.percentage}%</span>
                                    </td>
                                    <td className="py-5 px-6 text-right text-[9px] font-bold text-muted-foreground">{format(new Date(exam.date), 'MMM dd, yyyy')}</td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* HIDDEN PROFESSIONAL TRANSCRIPT LAYER (ONLY FOR PDF DOWNLOAD) - UDVASH STYLE */}
      <div id="pdf-transcript-layer" style={{ position: 'fixed', left: '-9999px', top: 0, width: '1200px', background: 'white', color: 'black', padding: '60px' }}>
         {report && (
            <div style={{ fontFamily: 'Arial, sans-serif' }}>
               {/* 1. Header Section */}
               <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                  <div style={{ height: '80px', width: '300px', background: '#f8fafc', margin: '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed #cbd5e1' }}>
                     <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#94a3b8' }}>INSTITUTIONAL LOGO SPACE</span>
                  </div>
                  <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#1e3a8a', margin: '0 0 5px 0', letterSpacing: '1px' }}>EXAM RESULT TRANSCRIPT</h1>
               </div>

               {/* 2. Student Info Grid (Udvash Style) */}
               <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid black', marginBottom: '40px' }}>
                  <tbody>
                     <tr>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc', width: '15%' }}>Reg. No</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold', width: '20%' }}>{report.profile.studentId}</td>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc', width: '15%' }}>Student Name</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold' }}>{report.profile.fullName}</td>
                     </tr>
                     <tr>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc' }}>Course / Batch</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold' }}>{report.profile.course || 'N/A'} ({report.profile.batch})</td>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc' }}>Session Year</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold' }}>2024-2025</td>
                     </tr>
                     <tr>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc' }}>Guardian Name</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold' }}>{report.profile.guardianName || 'N/A'}</td>
                        <th style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', background: '#f8fafc' }}>Emergency Phone</th>
                        <td style={{ padding: '10px', border: '1px solid black', fontSize: '12px', fontWeight: 'bold' }}>{report.profile.guardianPhone || report.profile.phone || 'N/A'}</td>
                     </tr>
                  </tbody>
               </table>

               {/* 3. Main Result Table (Udvash Style) */}
               <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid black' }}>
                  <thead>
                     <tr style={{ background: '#f8fafc' }}>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center', width: '25%' }}>Exam Name</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Correct</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Wrong</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Negative Marks</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center', background: '#dcfce7' }}>Obtained Marks</th>
                        <th rowSpan={2} style={{ padding: '15px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Highest Marks</th>
                        <th colSpan={2} style={{ padding: '10px', border: '1px solid black', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Merit Position</th>
                     </tr>
                     <tr style={{ background: '#f8fafc' }}>
                        <th style={{ padding: '8px', border: '1px solid black', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Batch Rank</th>
                        <th style={{ padding: '8px', border: '1px solid black', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', textAlign: 'center' }}>Overall Rank</th>
                     </tr>
                  </thead>
                  <tbody>
                     {(report.academic.history || []).map((exam: any, i: number) => (
                        <tr key={i}>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', fontWeight: 'bold' }}>{exam.examTitle}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', color: '#16a34a', fontWeight: 'bold' }}>{exam.totalCorrect || 0}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', color: '#dc2626', fontWeight: 'bold' }}>{exam.totalWrong || 0}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', color: '#ea580c', fontWeight: 'bold' }}>-{exam.totalNegativeMarks || 0}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '12px', textAlign: 'center', fontWeight: '900', color: '#1e3a8a', background: '#dcfce7' }}>{exam.marksObtained}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', fontWeight: 'bold' }}>{exam.highestMarks || exam.totalMarks}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', fontWeight: 'bold', color: '#1e3a8a' }}>#{exam.batchRank || exam.rank}</td>
                           <td style={{ padding: '12px', border: '1px solid black', fontSize: '11px', textAlign: 'center', fontWeight: 'bold', color: '#1e3a8a' }}>#{exam.rank}</td>
                        </tr>
                     ))}
                  </tbody>
               </table>

               {/* 4. Signature Section */}
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '150px', marginTop: '100px', padding: '0 50px' }}>
                  <div style={{ textAlign: 'center' }}>
                     <div style={{ borderTop: '2px solid black', width: '250px', margin: '0 auto 5px' }}></div>
                     <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase' }}>Branch Manager</span>
                     <p style={{ fontSize: '10px', margin: '5px 0 0 0', color: '#64748b' }}>Date: ________________</p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                     <div style={{ borderTop: '2px solid black', width: '250px', margin: '0 auto 5px' }}></div>
                     <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase' }}>Guardian</span>
                     <p style={{ fontSize: '10px', margin: '5px 0 0 0', color: '#64748b' }}>Date: ________________</p>
                  </div>
               </div>

               {/* 5. Institutional Footer */}
               <div style={{ marginTop: '100px', textAlign: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
                  <p style={{ fontSize: '9px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 }}>Keep Striving for Excellence. Your Hard Work is Your Best Asset.</p>
               </div>
            </div>
         )}
      </div>

      {/* EXPENSE COMMAND MODAL */}
      <Dialog open={isExpenseModalOpen} onOpenChange={setIsExpenseModalOpen}>
        <DialogContent className="w-[calc(100%-1rem)] sm:w-full max-w-md bg-background border-border rounded-[1.5rem] sm:rounded-[2.5rem] p-5 sm:p-10">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-foreground">
              Record <span className="text-red-500">Expenditure</span>
            </DialogTitle>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Financial Outflow Protocol</p>
          </DialogHeader>

          <form onSubmit={(e) => handleFinancialOperation(e, 'EXPENSE')} className="space-y-6 mt-6">
             <div className="space-y-4">
               <div className="space-y-1">
                 <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">Expense Rationale</label>
                 <input 
                   name="title" 
                   required
                   placeholder="e.g. Office Rent - April 2024"
                   className="w-full h-14 px-5 rounded-2xl bg-muted/50 border border-border focus:border-red-500/50 outline-none text-xs font-black uppercase tracking-wider transition-all text-foreground"
                 />
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">Remittance Value</label>
                   <input 
                     name="amount" 
                     type="number"
                     required
                     placeholder="0.00"
                     className="w-full h-14 px-5 rounded-2xl bg-muted/50 border border-border focus:border-red-500/50 outline-none text-xs font-black transition-all text-foreground"
                   />
                 </div>
                 <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">Category</label>
                   <select 
                     name="category"
                     className="w-full h-14 px-5 rounded-2xl bg-muted/50 border border-border focus:border-red-500/50 outline-none text-[10px] font-black uppercase tracking-widest transition-all appearance-none text-foreground"
                   >
                     <option value="RENT">Rent</option>
                     <option value="SALARY">Salary</option>
                     <option value="UTILITY">Utility</option>
                     <option value="MARKETING">Marketing</option>
                     <option value="MAINTENANCE">Maintenance</option>
                     <option value="OTHER">Other</option>
                   </select>
                 </div>
               </div>

               <div className="space-y-1">
                 <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">Voucher Attachment (Audit Ready)</label>
                 <div 
                   onClick={() => fileInputRef.current?.click()}
                   className="w-full h-24 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 hover:border-red-500/30 transition-all cursor-pointer group"
                 >
                   <input 
                     type="file" 
                     ref={fileInputRef} 
                     onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                     className="hidden" 
                     accept="image/*"
                   />
                   {receiptFile ? (
                     <div className="text-[10px] font-black text-brand-500 uppercase flex items-center gap-2">
                       <ShieldCheck className="h-4 w-4" /> {receiptFile.name.slice(0, 20)}...
                     </div>
                   ) : (
                     <>
                       <Receipt className="h-6 w-6 text-white/20 group-hover:text-red-500 transition-colors" />
                       <span className="text-[8px] font-black uppercase tracking-widest text-white/20 group-hover:text-muted-foreground/50">Upload Receipt (Image)</span>
                     </>
                   )}
                 </div>
               </div>
             </div>

             <button 
               type="submit" 
               disabled={isSubmitting}
               className="w-full h-14 rounded-2xl bg-red-500 text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-400 transition-all shadow-xl shadow-red-500/10 flex items-center justify-center gap-3 disabled:opacity-50"
             >
               {isSubmitting ? 'Synchronizing...' : (
                 <>
                   <Plus className="h-4 w-4" /> Finalize Expenditure
                 </>
               )}
             </button>
          </form>
        </DialogContent>
      </Dialog>

      {/* WITHDRAWAL COMMAND MODAL */}
      <Dialog open={isWithdrawModalOpen} onOpenChange={setIsWithdrawModalOpen}>
        <DialogContent className="w-[calc(100%-1rem)] sm:w-full max-w-md bg-background border-border rounded-[1.5rem] sm:rounded-[2.5rem] p-5 sm:p-10">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-foreground">
              Profit <span className="text-foreground">Withdrawal</span>
            </DialogTitle>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Equity Retrieval Protocol</p>
          </DialogHeader>

          <form onSubmit={(e) => handleFinancialOperation(e, 'WITHDRAWAL')} className="space-y-6 mt-6">
             <div className="p-6 rounded-2xl bg-brand-500/5 border border-brand-500/10 space-y-2">
                <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-brand-500/60">
                   <span>Available Liquidity</span>
                   <Wallet className="h-3 w-3" />
                </div>
                <div className="text-2xl font-black italic text-foreground tracking-tighter leading-none">৳{profitability?.liquidCash.toLocaleString() || '0'}</div>
             </div>

             <div className="space-y-4">
                <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">Withdrawal Purpose</label>
                   <input 
                     name="title" 
                     required
                     placeholder="e.g. Owner Profit Distribution"
                     className="w-full h-14 px-5 rounded-2xl bg-muted/50 border border-border focus:border-border/500 outline-none text-xs font-black uppercase tracking-wider transition-all text-foreground"
                   />
                </div>
                <div className="space-y-1">
                   <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">Retrieved Value</label>
                   <input 
                     name="amount" 
                     type="number"
                     required
                     placeholder="0.00"
                     className="w-full h-14 px-5 rounded-2xl bg-muted/50 border border-border focus:border-border/500 outline-none text-xs font-black transition-all text-foreground"
                   />
                </div>
             </div>

             <button 
               type="submit" 
               disabled={isSubmitting}
               className="w-full h-14 rounded-2xl bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-gray-100 transition-all shadow-xl shadow-white/5 flex items-center justify-center gap-3 disabled:opacity-50"
             >
               {isSubmitting ? 'Authorizing...' : (
                 <>
                   <ArrowDownRight className="h-4 w-4" /> Authorize Withdrawal
                 </>
               )}
             </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
