'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ImageIcon, Loader2, UploadCloud, X } from 'lucide-react';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  className?: string;
}

export function ImageUpload({ value, onChange, className }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        variant: "destructive",
        title: "Protocol Error",
        description: "Only image assets are accepted for identity synthesis."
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
            timeout: 180000 // 180 second timeout for slow networks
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
        title: "Identity Signal Uploaded",
        description: "The image asset has been successfully transmitted."
      });
    } catch (error) {
      console.error('Upload failed:', error);
      toast({
        variant: "destructive",
        title: "Link Interrupted",
        description: "Failed to transmit the image asset through the matrix."
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className={cn("w-full h-full", className)}>
      <div 
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed border-border/50 rounded-xl h-full flex flex-col items-center justify-center transition-all hover:border-brand-500/30 hover:bg-brand-500/[0.02] overflow-hidden bg-muted/30",
          value && "border-none shadow-2xl shadow-brand-500/5"
        )}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleUpload} 
          className="hidden" 
          accept="image/*"
        />

        {value ? (
          <>
            <img src={value} alt="Upload" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-background/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-1">
               <div className="h-8 w-8 rounded-full bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/40">
                  <UploadCloud className="h-4 w-4 text-black" />
               </div>
               <span className="text-[8px] font-black uppercase tracking-[0.2em] text-foreground drop-shadow-md">Replace</span>
            </div>
            <button 
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-background/60 backdrop-blur-md border border-border text-foreground flex items-center justify-center hover:bg-red-500 hover:border-red-500 transition-all shadow-xl z-20"
            >
              <X className="h-3 w-3" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-muted-foreground group-hover:text-brand-500 transition-all duration-500">
            {isUploading ? (
              <div className="relative">
                 <div className="absolute inset-0 bg-brand-500/20 blur-xl animate-pulse rounded-full" />
                 <Loader2 className="h-6 w-6 animate-spin text-brand-500 relative" />
              </div>
            ) : (
              <div className="h-10 w-10 rounded-lg bg-white/[0.03] border border-border/50 flex items-center justify-center group-hover:scale-110 group-hover:border-brand-500/20 transition-all duration-500 shadow-inner">
                 <ImageIcon className="h-5 w-5 opacity-40 group-hover:opacity-100 transition-opacity" />
              </div>
            )}
            <div className="text-center space-y-0.5">
              <p className="text-[8px] font-black uppercase tracking-[0.15em] group-hover:tracking-[0.2em] transition-all">
                {isUploading ? "Uploading..." : "Upload"}
              </p>
              <p className="text-[7px] font-bold opacity-30 uppercase tracking-widest">
                JPG • PNG • WebP
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
