'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { FileText, Loader2, UploadCloud, X, CheckCircle, Trash2 } from 'lucide-react';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface PdfUploadProps {
  value: string;
  onChange: (url: string) => void;
  className?: string;
}

export function PdfUpload({ value, onChange, className }: PdfUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({
        variant: "destructive",
        title: "Protocol Error",
        description: "Only PDF documents are accepted for this matrix."
      });
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      let uploadedUrl = '';
      let retries = 3;
      
      while (retries > 0) {
        try {
          const { data } = await api.post('/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 180000 // 180 second timeout for large files on slow networks
          });
          uploadedUrl = data.url;
          break; // Success, exit loop
        } catch (error) {
          retries--;
          if (retries === 0) throw error;
          // Wait 2 seconds before retrying
          await new Promise(res => setTimeout(res, 2000));
        }
      }

      onChange(uploadedUrl);
      toast({
        title: "Document Uploaded",
        description: "The PDF asset has been successfully transmitted."
      });
    } catch (error) {
      console.error('Upload failed:', error);
      toast({
        variant: "destructive",
        title: "Link Interrupted",
        description: "Failed to transmit the document."
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className={cn("space-y-4 w-full", className)}>
      <div 
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed border-border/50 rounded-[2rem] h-40 flex flex-col items-center justify-center transition-all hover:border-brand-500/30 hover:bg-brand-500/[0.02] overflow-hidden bg-muted/30",
          value && "border-none border-brand-500/50 bg-brand-500/5 shadow-2xl shadow-brand-500/5"
        )}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleUpload} 
          className="hidden" 
          accept="application/pdf"
        />

        {value ? (
          <div className="flex flex-col items-center gap-3">
             <div className="h-16 w-16 rounded-full bg-brand-500/10 flex items-center justify-center shadow-2xl">
                <CheckCircle className="h-8 w-8 text-brand-500" />
             </div>
             <div className="text-center">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-500 block">PDF Linked Successfully</span>
                <span className="text-[8px] font-bold text-muted-foreground break-all px-4 max-w-xs block truncate mt-1">{value}</span>
             </div>
             <div className="absolute inset-0 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-3">
               <div className="h-12 w-12 rounded-full bg-red-500 flex items-center justify-center shadow-2xl shadow-red-500/40 cursor-pointer" onClick={(e) => { e.stopPropagation(); onChange(''); }}>
                  <Trash2 className="h-5 w-5 text-black" />
               </div>
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-foreground">Remove PDF</span>
             </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-muted-foreground group-hover:text-brand-500 transition-all duration-500">
            {isUploading ? (
              <div className="relative">
                 <div className="absolute inset-0 bg-brand-500/20 blur-xl animate-pulse rounded-full" />
                 <Loader2 className="h-12 w-12 animate-spin text-brand-500 relative" />
              </div>
            ) : (
              <div className="h-16 w-16 rounded-[1.2rem] bg-white/[0.03] border border-border/50 flex items-center justify-center mb-1 group-hover:scale-110 group-hover:border-brand-500/20 transition-all duration-500 shadow-inner">
                 <FileText className="h-8 w-8 opacity-40 group-hover:opacity-100 transition-opacity" />
              </div>
            )}
            <div className="text-center space-y-1">
              <p className="text-[11px] font-black uppercase tracking-[0.2em] group-hover:tracking-[0.3em] transition-all">
                {isUploading ? "Transmitting Signal..." : "Initialize PDF Upload"}
              </p>
              <p className="text-[9px] font-bold opacity-30 uppercase tracking-widest">
                Support: PDF ONLY
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
