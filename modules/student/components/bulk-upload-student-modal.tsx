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

interface BulkUploadStudentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function BulkUploadStudentModal({ open, onOpenChange, onSuccess }: BulkUploadStudentModalProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [results, setResults] = useState<{ processed: number; skipped: number; skippedDetails: any[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const parseCSV = (text: string) => {
    const lines = text.split('\n');
    const parsedData = [];
    
    // Skip header if it exists. Assuming format: Name, Roll, Phone, Guardian Phone
    const startIndex = lines[0].toLowerCase().includes('name') ? 1 : 0;
    
    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(',').map(s => s.trim());
      
      const name = parts[0];
      let roll = parts[1];
      const phone = parts[2];
      let guardianPhone = parts[3];
      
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
          createGuardianProfile: false,
          guardian: 'none'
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
      const text = await file.text();
      const parsedData = parseCSV(text);

      if (parsedData.length === 0) {
        toast({
          title: "Invalid File Format",
          description: "Could not parse any valid results from the CSV. Ensure format is 'Name, Roll, Phone, GuardianPhone'.",
          variant: "destructive"
        });
        return;
      }

      // Upload sequentially to avoid overloading
      for (const data of parsedData) {
        try {
          await StudentService.create(data as any);
          processed++;
        } catch (error: any) {
          skipped++;
          skippedDetails.push({
            name: data.fullName,
            reason: error.response?.data?.message || error.message || "Failed to create"
          });
        }
      }

      setResults({ processed, skipped, skippedDetails });

      if (skipped > 0) {
        toast({
          title: "⚠️ Bulk Upload Complete (With Skips)",
          description: `Saved: ${processed}. Skipped: ${skipped}.`,
          variant: processed === 0 ? "destructive" : "default",
        });
      } else {
        toast({
          title: "✅ Bulk Upload Complete",
          description: `All ${processed} students saved successfully.`,
        });
      }

      if (processed > 0) {
        queryClient.invalidateQueries({ queryKey: ['students'] });
        onSuccess();
      }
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
      <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-[500px] border-border/50 bg-card shadow-2xl p-0 overflow-hidden gap-0 rounded-[2rem]">
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-3 text-brand-500 mb-2">
            <FileSpreadsheet className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">Mass Terminal</span>
          </div>
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            Bulk Student <span className="text-brand-500">Uplink</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            Upload a CSV file containing Student details (Name, Roll, Phone, GuardianPhone).
          </DialogDescription>
        </DialogHeader>

        <div className="p-8 pt-4 space-y-6">
          {!results ? (
            <div 
              className="border-2 border-dashed border-border hover:border-brand-500/50 transition-colors rounded-3xl p-12 flex flex-col items-center justify-center text-center cursor-pointer bg-muted/50"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                accept=".csv" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                disabled={isUploading}
              />
              
              {isUploading ? (
                <>
                  <Loader2 className="w-12 h-12 text-brand-500 animate-spin mb-4" />
                  <h3 className="text-sm font-black uppercase tracking-widest">Processing Upload...</h3>
                  <p className="text-[10px] text-muted-foreground mt-2 uppercase">Please do not close this window.</p>
                </>
              ) : (
                <>
                  <UploadCloud className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-sm font-black uppercase tracking-widest">Select CSV File</h3>
                  <p className="text-[10px] text-muted-foreground mt-2 uppercase font-bold">Format: Name, Roll, Phone, GuardianPhone</p>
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
