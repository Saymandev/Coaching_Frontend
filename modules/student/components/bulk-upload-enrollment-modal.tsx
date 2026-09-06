import { useState, useRef } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { UploadCloud, FileSpreadsheet, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { StudentService } from '@/services/student-service';
import { useQueryClient } from '@tanstack/react-query';
import { Progress } from '@/components/ui/progress';
import * as XLSX from 'xlsx';

import { useBatches } from '@/hooks/api/use-batches';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface BulkUploadEnrollmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function BulkUploadEnrollmentModal({ open, onOpenChange, onSuccess }: BulkUploadEnrollmentModalProps) {
  const { batches } = useBatches();
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [results, setResults] = useState<{ processed: number; skipped: number; skippedDetails: any[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const parseSpreadsheetData = (data: any[][]) => {
    if (data.length < 2) return [];

    const headers = (data[0] || []).map(h => String(h).toLowerCase().trim());
    
    // Auto-detect columns based on header strings
    let nameIdx = headers.findIndex(h => h?.includes('name') && !h?.includes('unit'));
    let rollIdx = headers.findIndex(h => h?.includes('roll'));
    let phoneIdx = headers.findIndex(h => h?.includes('student p') || h === 'phone');
    let guardianIdx = headers.findIndex(h => h?.includes('gardian') || h?.includes('guardian'));
    
    // Fallback if no exact headers found
    if (nameIdx === -1) nameIdx = 0;
    if (rollIdx === -1) rollIdx = 1;
    if (phoneIdx === -1) phoneIdx = 2;
    if (guardianIdx === -1) guardianIdx = 3;

    const parsedData = [];
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row || row.length === 0 || !row[nameIdx]) continue;
      
      let name = row[nameIdx]?.toString().trim() || '';
      let roll = row[rollIdx]?.toString().trim() || '';
      let phone = row[phoneIdx]?.toString().trim() || '';
      let guardianPhone = row[guardianIdx]?.toString().trim() || '';
      
      // Excel might drop leading zeros for phones
      if (phone && !phone.startsWith('0') && phone.length > 8) phone = '0' + phone;
      if (guardianPhone && !guardianPhone.startsWith('0') && guardianPhone.length > 8) guardianPhone = '0' + guardianPhone;
      
      if (name && roll) {
        // Pad roll to 4 digits if it is 3 digits
        if (roll.length === 3) {
          roll = '0' + roll;
        }

        // If guardian phone is missing or empty, use student phone
        if (!guardianPhone) {
          guardianPhone = phone;
        }

        parsedData.push({
          fullName: name,
          omrRoll: roll,
          phoneNumber: phone,
          guardianPhone: guardianPhone,
          password: '123456',
          type: 'school', // default type
          createGuardianProfile: false
        });
      }
    }
    return parsedData;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setResults(null);
    
    let processed = 0;
    let skipped = 0;
    const skippedDetails = [];

    try {
      let parsedData: any[] = [];

      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        parsedData = parseSpreadsheetData(jsonData as any[][]);
      } else {
        const text = await file.text();
        const lines = text.split('\n').map(l => l.split(','));
        parsedData = parseSpreadsheetData(lines);
      }

      if (parsedData.length === 0) {
        toast({
          title: "Invalid File Format",
          description: "Could not parse any valid results from the file. Ensure the headers contain 'Name, Roll, Phone'.",
          variant: "destructive"
        });
        return;
      }

      setUploadProgress({ current: 0, total: parsedData.length });

      try {
        if (!selectedBatchId) {
          throw new Error('Please select a batch first');
        }
        const response = await StudentService.bulkUploadAndEnroll(parsedData, selectedBatchId);
        setResults({
          processed: response.processed,
          skipped: response.skipped,
          skippedDetails: response.skippedDetails
        });
      } catch (error: any) {
        toast({
          title: "Upload Failed",
          description: error.response?.data?.message || error.message || "Failed to process bulk upload.",
          variant: "destructive"
        });
        return;
      }

      if (results || true) { // We set results above, so we know we have response
        const processed = results?.processed || (await setResults && 0); // fallback check, though results will be set in next render
      }

      setResults(prev => {
        if (!prev) return prev;
        if (prev.skipped > 0) {
          toast({
            title: "⚠️ Bulk Upload Complete (With Skips)",
            description: `Saved: ${prev.processed}. Skipped: ${prev.skipped}.`,
            variant: prev.processed === 0 ? "destructive" : "default",
          });
        } else {
          toast({
            title: "✅ Bulk Upload Complete",
            description: `All ${prev.processed} students saved successfully.`,
          });
        }

        if (prev.processed > 0) {
          queryClient.invalidateQueries({ queryKey: ['students'] });
          onSuccess();
        }
        return prev;
      });
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message || "An error occurred during processing.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-background border-border shadow-2xl">
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-3 border-b border-border/50 pb-4 mb-4">
            <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
            <DialogTitle className="text-xl font-black uppercase tracking-[0.2em] text-brand-500">
              Bulk Upload & Enroll
            </DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground font-medium flex items-center gap-2">
            Upload student Excel/CSV data and automatically enroll them in the chosen batch.
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 pt-2 space-y-6">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Target Batch</label>
            <Select value={selectedBatchId} onValueChange={setSelectedBatchId} disabled={isUploading}>
              <SelectTrigger className="w-full bg-muted/50 border-border rounded-xl h-12">
                <SelectValue placeholder="Select Batch" />
              </SelectTrigger>
              <SelectContent>
                {batches?.map((batch: any) => (
                  <SelectItem key={batch._id} value={batch._id}>
                    {batch.name} - {batch.course?.name || 'No Course'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!results ? (
            <div 
              className="border-2 border-dashed border-border rounded-3xl p-10 flex flex-col items-center justify-center text-center transition-all duration-300 hover:border-brand-500/50 hover:bg-brand-500/5 group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                disabled={isUploading}
              />
              
              {isUploading ? (
                <div className="w-full flex flex-col items-center">
                  <Loader2 className="w-12 h-12 text-brand-500 animate-spin mb-4" />
                  <h3 className="text-sm font-black uppercase tracking-widest mb-4">Processing Upload...</h3>
                  
                  <Progress value={100} className="w-full h-2 mb-2 animate-pulse" />
                  
                  <p className="text-xs font-bold text-brand-500 mt-2 uppercase tracking-widest">
                    Sending {uploadProgress.total} records to server...
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-4 uppercase font-black">Please do not close this window.</p>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-sm font-black uppercase tracking-widest">Select Excel or CSV File</h3>
                  <p className="text-[10px] text-muted-foreground mt-2 uppercase font-bold">Auto-detects: Name, Roll, Phone, Guardian</p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-6 rounded-3xl border border-border/50 bg-muted/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-brand-500" />
                  <span className="text-xs font-black uppercase tracking-widest">Successfully Processed</span>
                </div>
                <span className="text-2xl font-black text-brand-500">{results.processed}</span>
              </div>

              {results.skipped > 0 && (
                <div className="space-y-2">
                  <div className="p-6 rounded-3xl border border-red-500/10 bg-red-500/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AlertCircle className="w-6 h-6 text-red-500" />
                      <span className="text-xs font-black uppercase tracking-widest">Skipped (Errors)</span>
                    </div>
                    <span className="text-2xl font-black text-red-500">{results.skipped}</span>
                  </div>
                  {results.skippedDetails && results.skippedDetails.length > 0 && (
                    <div className="max-h-32 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                      {results.skippedDetails.map((s: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-red-500/5 border border-red-500/10 text-xs">
                          <span className="font-bold text-foreground/80">{s.name}</span>
                          <span className="font-bold text-red-400 text-[10px] uppercase">{s.reason}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              <Button 
                onClick={() => setResults(null)}
                className="w-full h-12 rounded-xl bg-muted/50 text-foreground font-black uppercase tracking-widest hover:bg-muted"
              >
                Upload Another File
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
